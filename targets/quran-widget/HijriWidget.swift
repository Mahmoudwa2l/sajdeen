import SwiftUI
import WidgetKit

// MARK: - Provider

struct HijriProvider: TimelineProvider {
    func placeholder(in context: Context) -> HijriDateEntry { .placeholder }

    func getSnapshot(in context: Context, completion: @escaping (HijriDateEntry) -> Void) {
        completion(WidgetStore.hijriDate())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<HijriDateEntry>) -> Void) {
        let entry = WidgetStore.hijriDate()
        // Refresh every night at midnight or every 1 hour
        let nextUpdate = Calendar.current.date(byAdding: .hour, value: 1, to: Date()) ?? Date()
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }
}

// MARK: - Views

struct HijriSmallView: View {
    let entry: HijriDateEntry

    var body: some View {
        VStack(alignment: .center, spacing: 4) {
            // Header: Crescent Icon + Weekday
            HStack(spacing: 4) {
                Image(systemName: "moon.stars.fill")
                    .font(.system(size: 11, weight: .bold))
                    .foregroundColor(.sajGreen)
                Text(entry.weekday.uppercased())
                    .font(.system(size: 9, weight: .bold))
                    .foregroundColor(.sajTextSec)
            }

            Spacer(minLength: 0)

            // Large Hijri Day Number
            Text(entry.hijriDay)
                .font(.system(size: 38, weight: .bold, design: .rounded))
                .foregroundColor(.sajTextPri)
                .minimumScaleFactor(0.8)

            // Hijri Month (Arabic / English)
            Text(entry.hijriMonthAr.isEmpty ? entry.hijriMonth : entry.hijriMonthAr)
                .font(.system(size: 15, weight: .bold, design: .serif))
                .foregroundColor(.sajGreen)
                .lineLimit(1)

            Text(entry.hijriYear)
                .font(.system(size: 10, weight: .semibold))
                .foregroundColor(.sajTextSec)

            Spacer(minLength: 0)

            // Gregorian Date Footer
            Text(entry.gregorianDate)
                .font(.system(size: 9, weight: .medium))
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(Color.sajBadgeBg)
                .foregroundColor(.sajTextSec)
                .cornerRadius(4)
        }
        .padding(10)
        .widgetBackground(Color.sajCardLight)
    }
}

struct HijriMediumView: View {
    let entry: HijriDateEntry

    var body: some View {
        HStack(spacing: 16) {
            // Left Column: Day Badge
            VStack(spacing: 2) {
                ZStack {
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .fill(Color.sajGreen)
                        .frame(width: 64, height: 64)
                    
                    VStack(spacing: 0) {
                        Text(entry.hijriDay)
                            .font(.system(size: 26, weight: .bold, design: .rounded))
                            .foregroundColor(.white)
                        Text(entry.hijriYear)
                            .font(.system(size: 8, weight: .bold))
                            .foregroundColor(.white.opacity(0.85))
                    }
                }
            }

            // Middle Column: Month & Details
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 6) {
                    Image(systemName: "calendar")
                        .font(.system(size: 12, weight: .bold))
                        .foregroundColor(.sajGreen)
                    Text("HIJRI CALENDAR")
                        .font(.system(size: 10, weight: .bold))
                        .foregroundColor(.sajTextSec)
                }

                Text("\(entry.hijriMonthAr) • \(entry.hijriMonth)")
                    .font(.system(size: 18, weight: .bold, design: .serif))
                    .foregroundColor(.sajTextPri)
                    .lineLimit(1)

                Text("\(entry.weekday), \(entry.gregorianDate)")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundColor(.sajTextSec)
                    .lineLimit(1)
            }

            Spacer()
        }
        .padding(14)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Widget Definition

struct HijriWidget: Widget {
    let kind = "HijriWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: HijriProvider()) { entry in
            HijriWidgetEntryView(entry: entry)
                .widgetURL(URL(string: "sajdeen://home"))
        }
        .configurationDisplayName("Hijri Calendar")
        .description("View today's Islamic Hijri date and calendar details.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct HijriWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: HijriDateEntry

    var body: some View {
        Group {
            switch family {
            case .systemMedium: HijriMediumView(entry: entry)
            default:           HijriSmallView(entry: entry)
            }
        }
        .widgetURL(URL(string: "sajdeen://home"))
    }
}
