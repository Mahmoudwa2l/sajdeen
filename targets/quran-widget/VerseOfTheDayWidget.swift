import SwiftUI
import WidgetKit

// MARK: - Provider

struct VerseOfTheDayProvider: TimelineProvider {
    func placeholder(in context: Context) -> VerseOfTheDayEntry { .placeholder }

    func getSnapshot(in context: Context, completion: @escaping (VerseOfTheDayEntry) -> Void) {
        completion(WidgetStore.verseOfTheDay())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<VerseOfTheDayEntry>) -> Void) {
        let entry = WidgetStore.verseOfTheDay()
        // Refresh every night at midnight or every 1 hour
        let nextUpdate = Calendar.current.date(byAdding: .hour, value: 1, to: Date()) ?? Date()
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }
}

// MARK: - Views

struct VerseOfTheDaySmallView: View {
    let entry: VerseOfTheDayEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            // Header Badge
            HStack(spacing: 4) {
                Image(systemName: "book.fill")
                    .font(.system(size: 11, weight: .bold))
                    .foregroundColor(.sajGreen)
                Text("DAILY VERSE")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundColor(.sajTextSec)
            }

            Spacer(minLength: 0)

            // Arabic Verse
            Text(entry.arabic)
                .font(.system(size: 16, weight: .bold, design: .serif))
                .foregroundColor(.sajTextPri)
                .lineLimit(2)
                .multilineTextAlignment(.leading)

            Spacer(minLength: 0)

            // Reference Badge
            Text(entry.reference)
                .font(.system(size: 10, weight: .semibold))
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(Color.sajBadgeBg)
                .foregroundColor(.sajGreen)
                .cornerRadius(4)
        }
        .padding(12)
        .widgetBackground(Color.sajCardLight)
    }
}

struct VerseOfTheDayMediumView: View {
    let entry: VerseOfTheDayEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            // Header
            HStack {
                HStack(spacing: 5) {
                    Image(systemName: "book.fill")
                        .font(.system(size: 13, weight: .bold))
                        .foregroundColor(.sajGreen)
                    Text("VERSE OF THE DAY")
                        .font(.system(size: 10, weight: .bold))
                        .foregroundColor(.sajTextSec)
                }

                Spacer()

                Text(entry.reference)
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundColor(.sajGreen)
            }

            // Arabic text
            Text(entry.arabic)
                .font(.system(size: 20, weight: .bold, design: .serif))
                .foregroundColor(.sajTextPri)
                .lineLimit(2)
                .multilineTextAlignment(.leading)

            // English translation
            Text("“\(entry.english)”")
                .font(.system(size: 12, weight: .medium, design: .default))
                .foregroundColor(.sajTextSec)
                .lineLimit(2)
        }
        .padding(14)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Widget Definition

struct VerseOfTheDayWidget: Widget {
    let kind = "VerseOfTheDayWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: VerseOfTheDayProvider()) { entry in
            VerseOfTheDayWidgetEntryView(entry: entry)
                .widgetURL(URL(string: "sajdeen://quran"))
        }
        .configurationDisplayName("Verse of the Day")
        .description("Read today's inspiring Quranic verse and translation.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct VerseOfTheDayWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: VerseOfTheDayEntry

    var body: some View {
        Group {
            switch family {
            case .systemMedium: VerseOfTheDayMediumView(entry: entry)
            default:           VerseOfTheDaySmallView(entry: entry)
            }
        }
        .widgetURL(URL(string: "sajdeen://quran"))
    }
}
