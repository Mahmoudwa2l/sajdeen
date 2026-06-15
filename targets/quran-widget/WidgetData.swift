import SwiftUI
import WidgetKit

// MARK: - App Group
let kAppGroup = "group.com.mahmoudbadr.sajdeen"

// MARK: - Brand Colors
extension Color {
    static let sajGreen       = Color(red: 29/255,  green: 174/255, blue: 135/255)
    static let sajBgLight     = Color(red: 240/255, green: 248/255, blue: 246/255)
    static let sajCardLight   = Color.white
    static let sajTextPri     = Color(red: 13/255,  green: 43/255,  blue: 36/255)
    static let sajTextSec     = Color(red: 74/255,  green: 138/255, blue: 119/255)
    static let sajRingBg      = Color(red: 216/255, green: 238/255, blue: 233/255)
    static let sajBadgeBg     = Color(red: 29/255,  green: 174/255, blue: 135/255).opacity(0.12)
    static let sajBestBg      = Color(red: 250/255, green: 180/255, blue: 50/255).opacity(0.12)
    static let sajBestText    = Color(red: 138/255, green: 91/255,  blue: 0/255)
}

// MARK: - Timeline Entries

struct LastReadEntry: TimelineEntry {
    let date: Date
    let surahName: String
    let surahNameArabic: String
    let ayahNumber: Int
    let juzNumber: Int
    let progress: Double   // 0.0 – 1.0

    static let placeholder = LastReadEntry(
        date: Date(), surahName: "Al-Baqarah",
        surahNameArabic: "الْبَقَرَة", ayahNumber: 120, juzNumber: 1, progress: 0.42
    )
}

struct KhatmaEntry: TimelineEntry {
    let date: Date
    let number: Int
    let juzCompleted: Int  // out of 30
    let percentage: Double // 0.0 – 1.0

    static let placeholder = KhatmaEntry(date: Date(), number: 3, juzCompleted: 12, percentage: 0.42)
}

struct PrayerRowData: Identifiable {
    let id = UUID()
    let name: String
    let time: String
    let isCurrent: Bool
    let isNext: Bool
    let icon: String
}

struct PrayerTimesEntry: TimelineEntry {
    let date: Date
    let nextPrayerName: String
    let nextPrayerTime: String
    let countdown: String
    let hijriDate: String
    let prayers: [PrayerRowData]

    static let placeholder = PrayerTimesEntry(
        date: Date(), nextPrayerName: "Asr", nextPrayerTime: "15:10",
        countdown: "01:08", hijriDate: "10 Ramadhan\n1446 H",
        prayers: [
            PrayerRowData(name: "Fajr",    time: "05:50", isCurrent: false, isNext: false, icon: "🌅"),
            PrayerRowData(name: "Dhuhr",   time: "12:05", isCurrent: true,  isNext: false, icon: "☀️"),
            PrayerRowData(name: "Asr",     time: "15:10", isCurrent: false, isNext: true,  icon: "🌤"),
            PrayerRowData(name: "Maghrib", time: "18:13", isCurrent: false, isNext: false, icon: "🌇"),
            PrayerRowData(name: "Isha",    time: "19:45", isCurrent: false, isNext: false, icon: "🌙"),
        ]
    )
}

struct StreakEntry: TimelineEntry {
    let date: Date
    let currentStreak: Int
    let bestStreak: Int
    let weekDays: [Bool]     // 7 booleans Sun→Sat
    let dayLabels: [String]
    let pagesRecitedToday: Int
    let pagesGoal: Int

    static let placeholder = StreakEntry(
        date: Date(), currentStreak: 14, bestStreak: 21,
        weekDays: [true, true, true, true, true, true, false],
        dayLabels: ["S","M","T","W","T","F","S"],
        pagesRecitedToday: 8, pagesGoal: 10
    )
}

// MARK: - UserDefaults Loader

private func jsonDict(forKey key: String) -> [String: Any]? {
    guard
        let defaults = UserDefaults(suiteName: kAppGroup),
        let str = defaults.string(forKey: key),
        let data = str.data(using: .utf8),
        let dict = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
    else { return nil }
    return dict
}

struct WidgetStore {
    static func lastRead() -> LastReadEntry {
        guard let d = jsonDict(forKey: "sajdeen_last_read") else { return .placeholder }
        return LastReadEntry(
            date: Date(),
            surahName:        d["surahName"]        as? String ?? "Al-Fatiha",
            surahNameArabic:  d["surahNameArabic"]  as? String ?? "الفاتحة",
            ayahNumber:       d["ayahNumber"]        as? Int    ?? 1,
            juzNumber:        d["juzNumber"]         as? Int    ?? 1,
            progress:         d["progress"]          as? Double ?? 0.0
        )
    }

    static func khatma() -> KhatmaEntry {
        guard let d = jsonDict(forKey: "sajdeen_khatma") else { return .placeholder }
        return KhatmaEntry(
            date: Date(),
            number:       d["number"]       as? Int    ?? 1,
            juzCompleted: d["juzCompleted"] as? Int    ?? 0,
            percentage:   d["percentage"]   as? Double ?? 0.0
        )
    }

    static func prayerTimes() -> PrayerTimesEntry {
        guard let d = jsonDict(forKey: "sajdeen_prayer_times") else { return .placeholder }
        var rows: [PrayerRowData] = []
        if let arr = d["prayers"] as? [[String: Any]] {
            for p in arr {
                rows.append(PrayerRowData(
                    name:      p["name"]      as? String ?? "",
                    time:      p["time"]      as? String ?? "",
                    isCurrent: p["isCurrent"] as? Bool   ?? false,
                    isNext:    p["isNext"]    as? Bool   ?? false,
                    icon:      p["icon"]      as? String ?? ""
                ))
            }
        }
        return PrayerTimesEntry(
            date: Date(),
            nextPrayerName: d["nextPrayerName"] as? String ?? "Fajr",
            nextPrayerTime: d["nextPrayerTime"] as? String ?? "--:--",
            countdown:      d["countdown"]      as? String ?? "--:--",
            hijriDate:      d["hijriDate"]      as? String ?? "",
            prayers: rows
        )
    }

    static func streak() -> StreakEntry {
        guard let d = jsonDict(forKey: "sajdeen_streak") else { return .placeholder }
        let weekDays  = d["weekDays"]  as? [Bool]   ?? Array(repeating: false, count: 7)
        let dayLabels = d["dayLabels"] as? [String] ?? ["S","M","T","W","T","F","S"]
        return StreakEntry(
            date: Date(),
            currentStreak:     d["currentStreak"]     as? Int ?? 0,
            bestStreak:        d["bestStreak"]         as? Int ?? 0,
            weekDays:          weekDays,
            dayLabels:         dayLabels,
            pagesRecitedToday: d["pagesRecitedToday"] as? Int ?? 0,
            pagesGoal:         d["pagesGoal"]          as? Int ?? 10
        )
    }
}
