import AVFoundation
import UIKit

/// H.264 + AAC into an MP4, fed with JPEG frames and 16-bit stereo PCM (48 kHz) from the engine.
final class VideoWriter {
    private let writer: AVAssetWriter
    private let video: AVAssetWriterInput
    private let adaptor: AVAssetWriterInputPixelBufferAdaptor
    private var audio: AVAssetWriterInput?
    private let width: Int, height: Int, fps: Int
    private var frames = 0
    private var pcm = Data()
    private var sent = 0
    private var format: CMAudioFormatDescription?

    init(url: URL, width: Int, height: Int, fps: Int, bitrate: Int) throws {
        self.width = width; self.height = height; self.fps = max(fps, 1)
        try? FileManager.default.removeItem(at: url)
        writer = try AVAssetWriter(outputURL: url, fileType: .mp4)
        writer.shouldOptimizeForNetworkUse = true
        video = AVAssetWriterInput(mediaType: .video, outputSettings: [
            AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: width, AVVideoHeightKey: height,
            AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: bitrate, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel]])
        video.expectsMediaDataInRealTime = false
        adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: video, sourcePixelBufferAttributes: [
            kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
            kCVPixelBufferWidthKey as String: width, kCVPixelBufferHeightKey as String: height])
        writer.add(video)
    }

    /// All the sound arrives first; it is written out alongside the frames.
    func addSound(_ d: Data) {
        if audio == nil && frames == 0 {
            let a = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 48000, AVNumberOfChannelsKey: 2, AVEncoderBitRateKey: 192_000])
            a.expectsMediaDataInRealTime = false
            var asbd = AudioStreamBasicDescription(mSampleRate: 48000, mFormatID: kAudioFormatLinearPCM, mFormatFlags: kAudioFormatFlagIsSignedInteger | kAudioFormatFlagIsPacked,
                                                  mBytesPerPacket: 4, mFramesPerPacket: 1, mBytesPerFrame: 4, mChannelsPerFrame: 2, mBitsPerChannel: 16, mReserved: 0)
            CMAudioFormatDescriptionCreate(allocator: nil, asbd: &asbd, layoutSize: 0, layout: nil, magicCookieSize: 0, magicCookie: nil, extensions: nil, formatDescriptionOut: &format)
            if writer.canAdd(a) { writer.add(a); audio = a }
        }
        pcm.append(d)
    }

    private func start() -> Bool {
        if writer.status == .writing { return true }
        guard writer.status == .unknown, writer.startWriting() else { return false }
        writer.startSession(atSourceTime: .zero)
        return true
    }

    /// Appends buffered sound up to `seconds`, as far as the writer will take it now.
    private func pour(upTo seconds: Double) {
        guard let audio, let format else { return }
        let limit = min(pcm.count / 4, Int(seconds * 48000))
        while sent < limit && audio.isReadyForMoreMediaData {
            let n = min(4800, pcm.count / 4 - sent)
            var block: CMBlockBuffer?
            CMBlockBufferCreateWithMemoryBlock(allocator: nil, memoryBlock: nil, blockLength: n * 4, blockAllocator: nil, customBlockSource: nil, offsetToData: 0, dataLength: n * 4, flags: 0, blockBufferOut: &block)
            guard let block else { return }
            pcm.withUnsafeBytes { p in _ = CMBlockBufferReplaceDataBytes(with: p.baseAddress! + sent * 4, blockBuffer: block, offsetIntoDestination: 0, dataLength: n * 4) }
            var sample: CMSampleBuffer?
            CMAudioSampleBufferCreateReadyWithPacketDescriptions(allocator: nil, dataBuffer: block, formatDescription: format, sampleCount: n,
                presentationTimeStamp: CMTime(value: CMTimeValue(sent), timescale: 48000), packetDescriptions: nil, sampleBufferOut: &sample)
            guard let sample, audio.append(sample) else { return }
            sent += n
        }
    }

    func addFrame(_ jpeg: Data) -> Bool {
        guard start(), let image = UIImage(data: jpeg)?.cgImage, let pool = adaptor.pixelBufferPool else { return false }
        var pb: CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil, pool, &pb)
        guard let pb else { return false }
        CVPixelBufferLockBaseAddress(pb, [])
        let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pb), width: width, height: height, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pb),
                            space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)
        ctx?.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
        CVPixelBufferUnlockBaseAddress(pb, [])
        var waited = 0
        while !video.isReadyForMoreMediaData {
            pour(upTo: Double(frames) / Double(fps) + 1)
            Thread.sleep(forTimeInterval: 0.005); waited += 1
            if waited > 2000 || writer.status != .writing { return false }
        }
        guard adaptor.append(pb, withPresentationTime: CMTime(value: CMTimeValue(frames), timescale: CMTimeScale(fps))) else { return false }
        frames += 1
        pour(upTo: Double(frames) / Double(fps) + 0.5)
        return true
    }

    func finish() -> Bool {
        guard writer.status == .writing, frames > 0 else { abort(); return false }
        video.markAsFinished()
        if let audio {
            let end = Double(frames) / Double(fps)
            var waited = 0
            while sent < min(pcm.count / 4, Int(end * 48000)) && waited < 2000 && writer.status == .writing {
                pour(upTo: end); Thread.sleep(forTimeInterval: 0.005); waited += 1
            }
            audio.markAsFinished()
        }
        let done = DispatchSemaphore(value: 0)
        writer.finishWriting { done.signal() }
        _ = done.wait(timeout: .now() + 30)
        return writer.status == .completed
    }

    func abort() { if writer.status == .writing { writer.cancelWriting() } }
}
