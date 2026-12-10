import WidgetKit
import SwiftUI

struct PrayerData: Codable {
    let fajr: String
    let sunrise: String
    let dhuhr: String
    let asr: String
    let maghrib: String
    let isha: String
    let nextPrayer: String
    let nextPrayerTime: String
    let updatedAt: String
}

struct PrayerEntry: TimelineEntry {
    let date: Date
    let prayerData: PrayerData?
}

struct PrayerTimelineProvider: TimelineProvider {
    let appGroup = "group.com.mahmoudbadr.sajdeen"
    let storageKey = "PRAYER_TIMES_DATA"

    func placeholder(in context: Context) -> PrayerEntry {
        PrayerEntry(date: Date(), prayerData: sampleData)
    }

    func getSnapshot(in context: Context, completion: @escaping (PrayerEntry) -> Void) {
        let entry = PrayerEntry(date: Date(), prayerData: loadData() ?? sampleData)
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerEntry>) -> Void) {
        let entry = PrayerEntry(date: Date(), prayerData: loadData())
        // Refresh every 30 minutes
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 30, to: Date())!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }

    private func loadData() -> PrayerData? {
        guard let userDefaults = UserDefaults(suiteName: appGroup),
              let jsonString = userDefaults.string(forKey: storageKey),
              let data = jsonString.data(using: .utf8) else {
            return nil
        }
        return try? JSONDecoder().decode(PrayerData.self, from: data)
    }

    private var sampleData: PrayerData {
        PrayerData(fajr: "04:30", sunrise: "06:00", dhuhr: "12:30", asr: "15:45", maghrib: "18:45", isha: "20:15", nextPrayer: "asr", nextPrayerTime: "15:45", updatedAt: "")
    }
}

struct PrayerRow: View {
    let name: String
    let time: String
    let isNext: Bool

    var body: some View {
        HStack {
            Text(name)
                .font(.system(size: 13, weight: isNext ? .bold : .regular))
                .foregroundColor(isNext ? Color.yellow : Color.white)
            Spacer()
            Text(time)
                .font(.system(size: 13, weight: isNext ? .bold : .medium, design: .monospaced))
                .foregroundColor(isNext ? Color.yellow : Color.white.opacity(0.9))
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 3)
        .background(isNext ? Color.white.opacity(0.15) : Color.clear)
        .cornerRadius(6)
    }
}

struct PrayerWidgetEntryView: View {
    var entry: PrayerTimelineProvider.Entry

    var body: some View {
        ZStack {
            LinearGradient(
                gradient: Gradient(colors: [Color(red: 0.08, green: 0.18, blue: 0.22), Color(red: 0.04, green: 0.09, blue: 0.12)]),
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )

            if let data = entry.prayerData {
                VStack(spacing: 3) {
                    HStack {
                        Text("SAJDEEN")
                            .font(.system(size: 10, weight: .bold))
                            .foregroundColor(Color(red: 0.11, green: 0.62, blue: 0.56))
                        Spacer()
                        Text("Next: \(data.nextPrayer.capitalized)")
                            .font(.system(size: 10, weight: .semibold))
                            .foregroundColor(.yellow)
                    }
                    .padding(.horizontal, 10)
                    .padding(.top, 8)

                    Divider().background(Color.white.opacity(0.2))

                    PrayerRow(name: "Fajr", time: data.fajr, isNext: data.nextPrayer.lowercased() == "fajr")
                    PrayerRow(name: "Dhuhr", time: data.dhuhr, isNext: data.nextPrayer.lowercased() == "dhuhr")
                    PrayerRow(name: "Asr", time: data.asr, isNext: data.nextPrayer.lowercased() == "asr")
                    PrayerRow(name: "Maghrib", time: data.maghrib, isNext: data.nextPrayer.lowercased() == "maghrib")
                    PrayerRow(name: "Isha", time: data.isha, isNext: data.nextPrayer.lowercased() == "isha")

                    Spacer(minLength: 4)
                }
            } else {
                Text("Open App to Sync Times")
                    .font(.caption)
                    .foregroundColor(.white)
            }
        }
    }
}

@main
struct PrayerWidget: Widget {
    let kind: String = "PrayerWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: PrayerTimelineProvider()) { entry in
            PrayerWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Islamic Prayer Times")
        .description("Displays daily prayer times and highlights the upcoming prayer.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
