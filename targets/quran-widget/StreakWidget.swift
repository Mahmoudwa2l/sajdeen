import SwiftUI
import WidgetKit

// MARK: - Provider

struct StreakProvider: TimelineProvider {
    func placeholder(in context: Context) -> StreakEntry { .placeholder }

    func getSnapshot(in context: Context, completion: @escaping (StreakEntry) -> Void) {
        completion(WidgetStore.streak())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<StreakEntry>) -> Void) {
        let entry = WidgetStore.streak()
        // Refresh every 15 minutes as a fallback.
        // The main app also triggers an immediate reload via
        // WidgetCenter.shared.reloadTimelines(ofKind:) whenever streak data changes.
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 15, to: Date()) ?? Date()
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }
}

// MARK: - Views

struct StreakSmallView: View {
    let entry: StreakEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            // Header: Flame + Title
            HStack(spacing: 4) {
                Text("🔥")
                    .font(.system(size: 14))
                Text("STREAK")
                    .font(.system(size: 10, weight: .bold))
                    .foregroundColor(.sajTextSec)
                Spacer()
            }

            Spacer(minLength: 0)

            // Current Streak Counter
            HStack(alignment: .firstTextBaseline, spacing: 3) {
                Text("\(entry.currentStreak)")
                    .font(.system(size: 32, weight: .bold, design: .rounded))
                    .foregroundColor(.sajTextPri)
                Text("days")
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundColor(.sajTextSec)
            }

            // Best streak subtext
            Text("Best: \(entry.bestStreak) days")
                .font(.system(size: 10, weight: .medium))
                .foregroundColor(.sajGreen)

            // 7-day indicator dots
            HStack(spacing: 3) {
                ForEach(0..<min(7, entry.weekDays.count), id: \.self) { i in
                    Circle()
                        .fill(entry.weekDays[i] ? Color.sajGreen : Color.sajRingBg)
                        .frame(width: 8, height: 8)
                }
            }
            .padding(.top, 2)
        }
        .padding(12)
        .widgetBackground(Color.sajCardLight)
    }
}

struct StreakMediumView: View {
    let entry: StreakEntry

    var body: some View {
        HStack(spacing: 16) {
            // Left: Flame & Streak number
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 4) {
                    Text("🔥")
                        .font(.system(size: 16))
                    Text("STREAK")
                        .font(.system(size: 11, weight: .bold))
                        .foregroundColor(.sajTextSec)
                }

                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    Text("\(entry.currentStreak)")
                        .font(.system(size: 36, weight: .bold, design: .rounded))
                        .foregroundColor(.sajTextPri)
                    Text("Days Streak")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundColor(.sajTextSec)
                }

                Text("Personal Best: \(entry.bestStreak) days")
                    .font(.system(size: 11, weight: .medium))
                    .foregroundColor(.sajGreen)
            }

            Spacer()

            // Right: 7-day weekly grid
            VStack(spacing: 6) {
                Text("THIS WEEK")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundColor(.sajTextSec)

                HStack(spacing: 5) {
                    ForEach(0..<min(7, entry.weekDays.count), id: \.self) { i in
                        VStack(spacing: 4) {
                            Text(entry.dayLabels.indices.contains(i) ? entry.dayLabels[i] : "D")
                                .font(.system(size: 9, weight: .bold))
                                .foregroundColor(.sajTextSec)

                            ZStack {
                                Circle()
                                    .fill(entry.weekDays[i] ? Color.sajGreen : Color.sajRingBg)
                                    .frame(width: 20, height: 20)
                                if entry.weekDays[i] {
                                    Image(systemName: "checkmark")
                                        .font(.system(size: 10, weight: .bold))
                                        .foregroundColor(.white)
                                }
                            }
                        }
                    }
                }
            }
        }
        .padding(14)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Widget Definition

struct StreakWidget: Widget {
    let kind = "StreakWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: StreakProvider()) { entry in
            StreakWidgetEntryView(entry: entry)
                .widgetURL(URL(string: "sajdeen://index"))
        }
        .configurationDisplayName("Reading Streak")
        .description("Track your daily Quran reading and prayer streak.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct StreakWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: StreakEntry

    var body: some View {
        Group {
            switch family {
            case .systemMedium: StreakMediumView(entry: entry)
            default:           StreakSmallView(entry: entry)
            }
        }
        .widgetURL(URL(string: "sajdeen://index"))
    }
}
