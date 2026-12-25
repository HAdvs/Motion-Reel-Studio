import SwiftUI
import AVKit

struct LoopingVideo: View {
    let url: URL
    @State private var player = AVQueuePlayer()
    @State private var looper: AVPlayerLooper?
    var body: some View {
        VideoPlayer(player: player)
            .onAppear { looper = AVPlayerLooper(player: player, templateItem: AVPlayerItem(url: url)); player.play() }
            .onDisappear { player.pause() }
    }
}
