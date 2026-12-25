# تطبيق الآيفون (iPhone app)

SwiftUI interface around the same template engine as the web and Android builds.

    python3 src/build.py          # build the engine page
    python3 ios/tools/prepare.py  # collect resources (needs cairosvg and Pillow)
    cd ios && xcodegen generate   # then open MotionReelStudio.xcodeproj in Xcode

To run on a real iPhone, choose your Apple ID team under Signing & Capabilities.
