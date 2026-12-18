# JavaScript bridge methods are called by name from the engine page.
-keepclassmembers class sa.yourmark.motionreel.engine.EngineBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
# Firestore maps documents to these data classes by reflection.
-keep class sa.yourmark.motionreel.data.model.** { *; }
-dontwarn com.google.errorprone.annotations.**
