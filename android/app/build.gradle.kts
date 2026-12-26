import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

/* Firebase and signing values come from local.properties (never committed) or from CI secrets. */
val localProps = Properties().apply {
    for (n in listOf("firebase.properties", "local.properties")) { val f = rootProject.file(n); if (f.exists()) f.inputStream().use { load(it) } }
}
fun cfg(key: String): String = (System.getenv(key)?.takeIf { it.isNotBlank() } ?: localProps.getProperty(key) ?: "").trim()
fun q(v: String) = "\"" + v.replace("\\", "\\\\").replace("\"", "\\\"") + "\""

val runNumber = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()

android {
    namespace = "sa.yourmark.motionreel"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.hadvs.motionreelstudio"
        minSdk = 26
        targetSdk = 35
        versionCode = runNumber
        versionName = "2.0.$runNumber"
        buildConfigField("String", "FB_API_KEY", q(cfg("FB_API_KEY")))
        buildConfigField("String", "FB_APP_ID", q(cfg("FB_APP_ID")))
        buildConfigField("String", "FB_PROJECT_ID", q(cfg("FB_PROJECT_ID")))
        buildConfigField("String", "FB_SENDER_ID", q(cfg("FB_SENDER_ID")))
        buildConfigField("String", "FB_BUCKET", q(cfg("FB_BUCKET")))
        buildConfigField("String", "FB_WEB_CLIENT_ID", q(cfg("FB_WEB_CLIENT_ID")))
        buildConfigField("String", "WEB_TOOL_URL", q("https://hadvs.github.io/Motion-Reel-Studio/"))
    }

    signingConfigs {
        /* a fixed debug key kept in the repo, so test builds update in place and keep one SHA-1 for Google sign-in */
        getByName("debug") {
            storeFile = file("debug.keystore"); storePassword = "android"; keyAlias = "androiddebugkey"; keyPassword = "android"
        }
        create("release") {
            val ks = cfg("MRS_KEYSTORE_PATH")
            if (ks.isNotEmpty() && file(ks).exists()) {
                storeFile = file(ks)
                storePassword = cfg("MRS_KEYSTORE_PASSWORD")
                keyAlias = cfg("MRS_KEY_ALIAS")
                keyPassword = cfg("MRS_KEY_PASSWORD")
            } else {
                /* no upload key yet: sign with the debug key so the build still installs; not for Google Play */
                initWith(getByName("debug"))
            }
        }
    }

    buildTypes {
        release {
            buildConfigField("String", "EMULATOR_HOST", "\"\"")
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.getByName("release")
        }
        debug {
            versionNameSuffix = "-debug"
            /* CI only: a debug build that talks to the Firebase emulators on the machine running the phone emulator */
            buildConfigField("String", "EMULATOR_HOST", q(cfg("MRS_EMULATOR_HOST")))
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true; buildConfig = true }
    packaging { resources { excludes += "/META-INF/{AL2.0,LGPL2.1}" } }

    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("generated/engineAssets"))
}

/* The editor runs the same engine as the web tool: dist/ is bundled into the app's assets/engine/. */
val copyEngine by tasks.registering(Copy::class) {
    from(rootProject.file("../dist")) { exclude(".nojekyll", "store.html", "admin.html", "store/**") }
    into(layout.buildDirectory.dir("generated/engineAssets/engine"))
}
tasks.named("preBuild") { dependsOn(copyEngine) }

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.lifecycle.process)
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.ui.graphics)
    implementation(libs.compose.ui.tooling.preview)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.compose.animation)
    implementation(libs.haze)
    implementation(libs.androidx.biometric)
    implementation(libs.androidx.security.crypto)
    implementation(platform(libs.firebase.bom))
    implementation(libs.firebase.auth)
    implementation(libs.firebase.firestore)
    implementation(libs.firebase.storage)
    implementation(libs.firebase.functions)
    implementation(libs.play.billing)
    implementation(libs.firebase.messaging)
    implementation(libs.androidx.credentials)
    implementation(libs.androidx.credentials.play)
    implementation(libs.googleid)
    implementation(libs.coroutines.play)
    implementation(libs.androidx.work)
    implementation(libs.androidx.webkit)
    implementation(libs.androidx.splash)
    testImplementation(libs.junit)
}
