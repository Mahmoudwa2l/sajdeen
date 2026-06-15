import SwiftUI
import WidgetKit

// MARK: - Provider

struct ContinueReadingProvider: TimelineProvider {
    func placeholder(in context: Context) -> LastReadEntry { .placeholder }
    func getSnapshot(in context: Context, completion: @escaping (LastReadEntry) -> Void) {
        completion(WidgetStore.lastRead())
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<LastReadEntry>) -> Void) {
        let entry = WidgetStore.lastRead()
        let refresh = Calendar.current.date(byAdding: .minute, value: 30, to: Date())!
        completion(Timeline(entries: [entry], policy: .after(refresh)))
    }
}

// MARK: - Small View

struct ContinueReadingSmallView: View {
    let entry: LastReadEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            // Label
            HStack(spacing: 4) {
                Image(systemName: "book.fill")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundColor(.sajTextSec)
                Text("LAST READ")
                    .font(.system(size: 9, weight: .bold))
                    .tracking(1)
                    .foregroundColor(.sajTextSec)
            }
            // Arabic
            Text(entry.surahNameArabic)
                .font(.system(size: 20))
                .foregroundColor(.sajTextPri)
                .frame(maxWidth: .infinity, alignment: .trailing)
                .environment(\.layoutDirection, .rightToLeft)
            Spacer()
            // Surah name
            Text(entry.surahName)
                .font(.system(size: 15, weight: .bold))
                .foregroundColor(.sajTextPri)
                .lineLimit(1)
            Text("Ayah \(entry.ayahNumber) · Juz \(entry.juzNumber)")
                .font(.system(size: 11, weight: .medium))
                .foregroundColor(.sajTextSec)
            // Progress bar
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    RoundedRectangle(cornerRadius: 3)
                        .fill(Color.sajRingBg)
                        .frame(height: 5)
                    RoundedRectangle(cornerRadius: 3)
                        .fill(Color.sajGreen)
                        .frame(width: geo.size.width * entry.progress, height: 5)
                }
            }
            .frame(height: 5)
        }
        .padding(14)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Medium View

struct ContinueReadingMediumView: View {
    let entry: LastReadEntry
    var body: some View {
        HStack(spacing: 0) {
            // LEFT
            VStack(alignment: .leading, spacing: 5) {
                HStack(spacing: 4) {
                    Image(systemName: "book.fill")
                        .font(.system(size: 10, weight: .bold))
                        .foregroundColor(.sajTextSec)
                    Text("LAST READ")
                        .font(.system(size: 10, weight: .bold))
                        .tracking(1)
                        .foregroundColor(.sajTextSec)
                }
                Text(entry.surahName)
                    .font(.system(size: 18, weight: .bold))
                    .foregroundColor(.sajTextPri)
                    .lineLimit(1)
                Text("Ayah \(entry.ayahNumber) · Juz \(entry.juzNumber)")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundColor(.sajTextSec)
                // Progress bar
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        RoundedRectangle(cornerRadius: 3)
                            .fill(Color.sajRingBg)
                            .frame(height: 5)
                        RoundedRectangle(cornerRadius: 3)
                            .fill(Color.sajGreen)
                            .frame(width: geo.size.width * entry.progress, height: 5)
                    }
                }
                .frame(height: 5)
                Spacer()
                // Continue button
                Link(destination: URL(string: "sajdeen://continue-reading")!) {
                    HStack(spacing: 4) {
                        Text("Continue")
                            .font(.system(size: 12, weight: .bold))
                        Image(systemName: "arrow.right")
                            .font(.system(size: 10, weight: .bold))
                    }
                    .foregroundColor(.white)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 7)
                    .background(Color.sajGreen)
                    .clipShape(Capsule())
                }
            }
            .padding(14)
            .frame(maxHeight: .infinity, alignment: .topLeading)

            Spacer()

            // RIGHT
            VStack(alignment: .trailing, spacing: 6) {
                Text(entry.surahNameArabic)
                    .font(.system(size: 24))
                    .foregroundColor(.sajTextPri)
                    .multilineTextAlignment(.trailing)
                    .environment(\.layoutDirection, .rightToLeft)
                Spacer()
                Text("\(Int(entry.progress * 100))% read")
                    .font(.system(size: 11, weight: .bold))
                    .foregroundColor(Color.sajGreen.opacity(0.8))
                    .padding(.horizontal, 10)
                    .padding(.vertical, 4)
                    .background(Color.sajBadgeBg)
                    .clipShape(Capsule())
            }
            .padding(14)
            .frame(maxHeight: .infinity, alignment: .topTrailing)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Widget

struct ContinueReadingWidget: Widget {
    let kind = "ContinueReadingWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ContinueReadingProvider()) { entry in
            Group {
                // SwiftUI picks view based on family via @Environment
                ContinueReadingWidgetEntryView(entry: entry)
            }
            .widgetURL(URL(string: "sajdeen://continue-reading"))
        }
        .configurationDisplayName("Continue Reading")
        .description("Pick up right where you left off in the Quran.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct ContinueReadingWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: LastReadEntry
    var body: some View {
        switch family {
        case .systemSmall:  ContinueReadingSmallView(entry: entry)
        default:            ContinueReadingMediumView(entry: entry)
        }
    }
}

// MARK: - Background helper (iOS 17 / pre-17)
extension View {
    func widgetBackground(_ color: Color) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            return AnyView(self.containerBackground(color, for: .widget))
        } else {
            return AnyView(self.background(color))
        }
    }
}
