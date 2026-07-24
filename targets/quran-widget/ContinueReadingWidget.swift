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
        // Refresh after 1 hour or when updated via app
        let nextUpdate = Calendar.current.date(byAdding: .hour, value: 1, to: Date()) ?? Date()
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }
}

// MARK: - Views

struct ContinueReadingSmallView: View {
    let entry: LastReadEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            // Header: Book Icon + Title
            HStack(spacing: 5) {
                Image(systemName: "book.fill")
                    .font(.system(size: 13, weight: .bold))
                    .foregroundColor(.sajGreen)
                Text("LAST READ")
                    .font(.system(size: 10, weight: .bold))
                    .foregroundColor(.sajTextSec)
                Spacer()
            }

            Spacer(minLength: 0)

            // Surah Name (Arabic / English)
            Text(entry.surahNameArabic.isEmpty ? entry.surahName : entry.surahNameArabic)
                .font(.system(size: 18, weight: .bold, design: .serif))
                .foregroundColor(.sajTextPri)
                .lineLimit(1)

            if !entry.surahName.isEmpty && !entry.surahNameArabic.isEmpty {
                Text(entry.surahName)
                    .font(.system(size: 11, weight: .medium))
                    .foregroundColor(.sajTextSec)
                    .lineLimit(1)
            }

            // Ayah & Juz Badges
            HStack(spacing: 4) {
                Text("Ayah \(entry.ayahNumber)")
                    .font(.system(size: 10, weight: .semibold))
                    .padding(.horizontal, 6)
                    .padding(.vertical, 3)
                    .background(Color.sajBadgeBg)
                    .foregroundColor(.sajGreen)
                    .cornerRadius(6)

                Text("Juz \(entry.juzNumber)")
                    .font(.system(size: 10, weight: .semibold))
                    .padding(.horizontal, 6)
                    .padding(.vertical, 3)
                    .background(Color.sajBadgeBg)
                    .foregroundColor(.sajGreen)
                    .cornerRadius(6)
            }
        }
        .padding(12)
        .widgetBackground(Color.sajCardLight)
    }
}

struct ContinueReadingMediumView: View {
    let entry: LastReadEntry

    var body: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 6) {
                    Image(systemName: "book.fill")
                        .font(.system(size: 14, weight: .bold))
                        .foregroundColor(.sajGreen)
                    Text("CONTINUE READING")
                        .font(.system(size: 11, weight: .bold))
                        .foregroundColor(.sajTextSec)
                }

                Text(entry.surahNameArabic.isEmpty ? entry.surahName : entry.surahNameArabic)
                    .font(.system(size: 22, weight: .bold, design: .serif))
                    .foregroundColor(.sajTextPri)
                    .lineLimit(1)

                Text("\(entry.surahName) • Ayah \(entry.ayahNumber) • Juz \(entry.juzNumber)")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundColor(.sajTextSec)
                    .lineLimit(1)
            }

            Spacer()

            // Continue Reading Button Icon
            ZStack {
                Circle()
                    .fill(Color.sajGreen)
                    .frame(width: 44, height: 44)
                Image(systemName: "arrow.right")
                    .font(.system(size: 18, weight: .bold))
                    .foregroundColor(.white)
            }
        }
        .padding(16)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Widget Definition

struct ContinueReadingWidget: Widget {
    let kind = "ContinueReadingWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ContinueReadingProvider()) { entry in
            ContinueReadingWidgetEntryView(entry: entry)
                .widgetURL(URL(string: "sajdeen://quran"))
        }
        .configurationDisplayName("Continue Reading")
        .description("Quickly jump back into your last read Quran surah.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct ContinueReadingWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: LastReadEntry

    var body: some View {
        Group {
            switch family {
            case .systemMedium: ContinueReadingMediumView(entry: entry)
            default:           ContinueReadingSmallView(entry: entry)
            }
        }
        .widgetURL(URL(string: "sajdeen://quran"))
    }
}
