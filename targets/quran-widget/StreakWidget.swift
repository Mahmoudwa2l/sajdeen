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
        // Refresh at midnight so the day indicators stay accurate
        var components = Calendar.current.dateComponents([.year, .month, .day], from: Date())
        components.day! += 1
        let midnight = Calendar.current.date(from: components) ?? Date().addingTimeInterval(86400)
        completion(Timeline(entries: [entry], policy: .after(midnight)))
    }
}

// MARK: - Day Dot Row

struct WeekDotRow: View {
    let weekDays: [Bool]
    let dayLabels: [String]

    var body: some View {
        HStack(spacing: 4) {
            ForEach(0..<min(weekDays.count, dayLabels.count), id: \.self) { i in
                VStack(spacing: 3) {
                    Text(dayLabels[i])
                        .font(.system(size: 9, weight: .bold))
                        .foregroundColor(Color.sajTextSec)
                    ZStack {
                        Circle()
                            .fill(weekDays[i] ? Color.sajGreen : Color.sajRingBg)
                            .frame(width: 20, height: 20)
                        Text(weekDays[i] ? "✓" : "·")
                            .font(.system(size: weekDays[i] ? 10 : 14, weight: .bold))
                            .foregroundColor(weekDays[i] ? .white : Color.sajTextSec)
                    }
                }
            }
        }
    }
}

// MARK: - Small View

struct StreakSmallView: View {
    let entry: StreakEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 4) {
                Text("🔥")
                    .font(.system(size: 10))
                Text("DAILY STREAK")
                    .font(.system(size: 9, weight: .bold))
                    .tracking(1)
                    .foregroundColor(.sajTextSec)
            }
            HStack(alignment: .bottom, spacing: 4) {
                Text("🔥")
                    .font(.system(size: 30))
                VStack(alignment: .leading, spacing: 0) {
                    Text("\(entry.currentStreak)")
                        .font(.system(size: 32, weight: .bold))
                        .foregroundColor(.sajTextPri)
                    Text("days")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundColor(.sajTextSec)
                }
            }
            Spacer()
            Text("🏆 Best: \(entry.bestStreak) days")
                .font(.system(size: 11, weight: .bold))
                .foregroundColor(Color.sajBestText)
                .padding(.horizontal, 10)
                .padding(.vertical, 4)
                .background(Color.sajBestBg)
                .clipShape(Capsule())
        }
        .padding(14)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Medium View

struct StreakMediumView: View {
    let entry: StreakEntry
    var body: some View {
        HStack(alignment: .top, spacing: 0) {
            // LEFT — flame + count + week dots
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 4) {
                    Text("DAILY STREAK")
                        .font(.system(size: 10, weight: .bold))
                        .tracking(0.8)
                        .foregroundColor(.sajTextSec)
                }
                HStack(alignment: .bottom, spacing: 4) {
                    Text("🔥")
                        .font(.system(size: 36))
                    VStack(alignment: .leading, spacing: 0) {
                        Text("\(entry.currentStreak)")
                            .font(.system(size: 34, weight: .bold))
                            .foregroundColor(.sajTextPri)
                        Text("days in a row")
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundColor(.sajTextSec)
                    }
                }
                Spacer(minLength: 4)
                WeekDotRow(weekDays: entry.weekDays, dayLabels: entry.dayLabels)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.leading, 14)
            .padding(.vertical, 14)

            // RIGHT — best streak + pages stat
            VStack(alignment: .trailing, spacing: 8) {
                Spacer()
                Text("🏆 Best: \(entry.bestStreak) days")
                    .font(.system(size: 11, weight: .bold))
                    .foregroundColor(Color.sajBestText)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 4)
                    .background(Color.sajBestBg)
                    .clipShape(Capsule())
                if entry.pagesGoal > 0 {
                    Text("\(entry.pagesRecitedToday)/\(entry.pagesGoal) pages\ntoday")
                        .font(.system(size: 11, weight: .bold))
                        .foregroundColor(.sajTextSec)
                        .multilineTextAlignment(.trailing)
                }
            }
            .padding(.trailing, 14)
            .padding(.vertical, 14)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Widget

struct StreakWidget: Widget {
    let kind = "StreakWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: StreakProvider()) { entry in
            StreakWidgetEntryView(entry: entry)
                .widgetURL(URL(string: "sajdeen://streak"))
        }
        .configurationDisplayName("Reading Streak")
        .description("Stay motivated with your daily Quran reading streak.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct StreakWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: StreakEntry
    var body: some View {
        switch family {
        case .systemSmall: StreakSmallView(entry: entry)
        default:           StreakMediumView(entry: entry)
        }
    }
}
