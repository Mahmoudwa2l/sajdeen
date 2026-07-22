import SwiftUI
import WidgetKit

// MARK: - Provider

struct PrayerTimesProvider: TimelineProvider {
    func placeholder(in context: Context) -> PrayerTimesEntry { .placeholder }
    func getSnapshot(in context: Context, completion: @escaping (PrayerTimesEntry) -> Void) {
        completion(WidgetStore.prayerTimes())
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerTimesEntry>) -> Void) {
        let entry = WidgetStore.prayerTimes()
        // Refresh every 5 minutes so countdown stays fresh
        let refresh = Calendar.current.date(byAdding: .minute, value: 5, to: Date())!
        completion(Timeline(entries: [entry], policy: .after(refresh)))
    }
}

// MARK: - Prayer Row View

struct PrayerRowView: View {
    let prayer: PrayerRowData
    var body: some View {
        HStack {
            // Next-prayer dot indicator
            if prayer.isNext {
                Circle()
                    .fill(Color.sajGreen)
                    .frame(width: 7, height: 7)
            } else {
                Color.clear.frame(width: 7, height: 7)
            }
            Text(prayer.icon)
                .font(.system(size: 13))
            Text(prayer.name)
                .font(.system(size: 13, weight: prayer.isCurrent || prayer.isNext ? .bold : .medium))
                .foregroundColor(.sajTextPri)
            if prayer.isCurrent {
                Text("Now")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundColor(.white)
                    .padding(.horizontal, 7)
                    .padding(.vertical, 2)
                    .background(Color.sajGreen)
                    .clipShape(Capsule())
            }
            Spacer()
            Text(prayer.time)
                .font(.system(size: 13, weight: .bold))
                .foregroundColor(Color(red: 15/255, green: 110/255, blue: 86/255))
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 5)
        .background(
            prayer.isCurrent ? Color.sajGreen.opacity(0.10) :
            prayer.isNext    ? Color.sajGreen.opacity(0.06) :
            Color.clear
        )
        .clipShape(RoundedRectangle(cornerRadius: 9))
    }
}

// MARK: - Small View (Next Prayer only)

struct PrayerSmallView: View {
    let entry: PrayerTimesEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("NEXT PRAYER")
                .font(.system(size: 9, weight: .bold))
                .tracking(1)
                .foregroundColor(.sajTextSec)
            Text(entry.nextPrayerName)
                .font(.system(size: 26, weight: .bold))
                .foregroundColor(.sajTextPri)
            Text("in \(entry.countdown)")
                .font(.system(size: 13, weight: .semibold))
                .foregroundColor(.sajGreen)
            Spacer()
            Text(entry.hijriDate)
                .font(.system(size: 11, weight: .semibold))
                .foregroundColor(.sajTextSec)
                .multilineTextAlignment(.leading)
        }
        .padding(14)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Medium View

struct PrayerMediumView: View {
    let entry: PrayerTimesEntry
    var body: some View {
        VStack(spacing: 6) {
            // Header
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("NEXT PRAYER")
                        .font(.system(size: 10, weight: .bold))
                        .tracking(0.8)
                        .foregroundColor(.sajTextSec)
                    Text(entry.nextPrayerName)
                        .font(.system(size: 20, weight: .bold))
                        .foregroundColor(.sajTextPri)
                    Text("in \(entry.countdown)")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundColor(.sajTextSec)
                }
                Spacer()
                Text(entry.hijriDate)
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundColor(.sajTextSec)
                    .multilineTextAlignment(.trailing)
            }
            .padding(.bottom, 2)

            // Prayer list (show first 4 to fit medium)
            ForEach(entry.prayers.prefix(4)) { prayer in
                PrayerRowView(prayer: prayer)
            }
        }
        .padding(14)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Large View

struct PrayerLargeView: View {
    let entry: PrayerTimesEntry
    var body: some View {
        VStack(spacing: 6) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("NEXT PRAYER")
                        .font(.system(size: 10, weight: .bold))
                        .tracking(0.8)
                        .foregroundColor(.sajTextSec)
                    Text(entry.nextPrayerName)
                        .font(.system(size: 24, weight: .bold))
                        .foregroundColor(.sajTextPri)
                    Text("in \(entry.countdown)")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundColor(.sajTextSec)
                }
                Spacer()
                Text(entry.hijriDate)
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundColor(.sajTextSec)
                    .multilineTextAlignment(.trailing)
            }
            .padding(.bottom, 4)

            ForEach(entry.prayers) { prayer in
                PrayerRowView(prayer: prayer)
            }
            Spacer()
        }
        .padding(16)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Lockscreen Views

@available(iOSApplicationExtension 16.0, *)
struct PrayerAccessoryCircularView: View {
    let entry: PrayerTimesEntry
    var body: some View {
        VStack(spacing: 2) {
            if let next = entry.prayers.first(where: { $0.isNext }) {
                Text(next.icon)
                    .font(.system(size: 18))
            } else {
                Image(systemName: "clock")
            }
            Text(entry.nextPrayerTime)
                .font(.system(size: 11, weight: .bold))
        }
        .widgetBackground(Color.clear)
    }
}

@available(iOSApplicationExtension 16.0, *)
struct PrayerAccessoryRectangularView: View {
    let entry: PrayerTimesEntry
    var body: some View {
        HStack {
            VStack(alignment: .leading, spacing: 2) {
                Text("Next: \(entry.nextPrayerName)")
                    .font(.headline)
                Text(entry.nextPrayerTime)
                    .font(.subheadline)
                    .foregroundColor(.white.opacity(0.8))
            }
            Spacer()
            if let next = entry.prayers.first(where: { $0.isNext }) {
                Text(next.icon)
                    .font(.title)
            }
        }
        .widgetBackground(Color.clear)
    }
}

// MARK: - Widget

struct PrayerTimesWidget: Widget {
    let kind = "PrayerTimesWidget"
    private var families: [WidgetFamily] {
        if #available(iOSApplicationExtension 16.0, *) {
            return [.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular]
        } else {
            return [.systemSmall, .systemMedium, .systemLarge]
        }
    }

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: PrayerTimesProvider()) { entry in
            PrayerTimesWidgetEntryView(entry: entry)
                .widgetURL(URL(string: "sajdeen://prayer"))
        }
        .configurationDisplayName("Prayer Times")
        .description("See the next prayer and full daily schedule.")
        .supportedFamilies(families)
    }
}

struct PrayerTimesWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: PrayerTimesEntry
    var body: some View {
        if #available(iOSApplicationExtension 16.0, *) {
            switch family {
            case .systemSmall: PrayerSmallView(entry: entry)
            case .systemLarge: PrayerLargeView(entry: entry)
            case .accessoryCircular: PrayerAccessoryCircularView(entry: entry)
            case .accessoryRectangular: PrayerAccessoryRectangularView(entry: entry)
            default:           PrayerMediumView(entry: entry)
            }
        } else {
            switch family {
            case .systemSmall: PrayerSmallView(entry: entry)
            case .systemLarge: PrayerLargeView(entry: entry)
            default:           PrayerMediumView(entry: entry)
            }
        }
    }
}
