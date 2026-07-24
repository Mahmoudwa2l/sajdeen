import SwiftUI
import WidgetKit

// MARK: - App Group
let kAppGroup = "group.com.mahmoudbadr.sajdeen"

// MARK: - Brand Colors (Dynamic Adaptive Light & Dark Mode)
extension Color {
    static let sajGreen = Color(red: 29/255, green: 174/255, blue: 135/255)

    // Adaptive Card Background (Light: Pure White / Dark: Midnight Emerald #0F1C19)
    static let sajCardBg = Color(UIColor { trait in
        trait.userInterfaceStyle == .dark
            ? UIColor(red: 15/255, green: 28/255, blue: 25/255, alpha: 1.0)
            : UIColor.white
    })

    // Legacy alias for compatibility
    static let sajCardLight = sajCardBg

    // Adaptive Primary Text (Light: Deep Emerald / Dark: Crisp Pure White)
    static let sajTextPri = Color(UIColor { trait in
        trait.userInterfaceStyle == .dark
            ? UIColor(red: 242/255, green: 252/255, blue: 249/255, alpha: 1.0)
            : UIColor(red: 13/255, green: 43/255, blue: 36/255, alpha: 1.0)
    })

    // Adaptive Secondary Text (Light: Medium Emerald / Dark: Soft Mint Silver)
    static let sajTextSec = Color(UIColor { trait in
        trait.userInterfaceStyle == .dark
            ? UIColor(red: 150/255, green: 212/255, blue: 196/255, alpha: 1.0)
            : UIColor(red: 74/255, green: 138/255, blue: 119/255, alpha: 1.0)
    })

    // Adaptive Ring / Border Track (Light: Soft Mint / Dark: Dark Emerald Track)
    static let sajRingBg = Color(UIColor { trait in
        trait.userInterfaceStyle == .dark
            ? UIColor(red: 28/255, green: 56/255, blue: 50/255, alpha: 1.0)
            : UIColor(red: 216/255, green: 238/255, blue: 233/255, alpha: 1.0)
    })

    // Adaptive Badge Background Tint
    static let sajBadgeBg = Color(UIColor { trait in
        trait.userInterfaceStyle == .dark
            ? UIColor(red: 29/255, green: 174/255, blue: 135/255, alpha: 0.24)
            : UIColor(red: 29/255, green: 174/255, blue: 135/255, alpha: 0.12)
    })

    static let sajBestBg   = Color(red: 250/255, green: 180/255, blue: 50/255).opacity(0.12)
    static let sajBestText = Color(red: 138/255, green: 91/255,  blue: 0/255)
}

// MARK: - Widget Background View Modifier (iOS 17+ & Dark Mode Support)
extension View {
    @ViewBuilder
    func widgetBackground<S: ShapeStyle>(_ style: S) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            self.containerBackground(style, for: .widget)
        } else {
            self.background(style)
        }
    }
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

struct HijriDateEntry: TimelineEntry {
    let date: Date
    let hijriDay: String
    let hijriMonth: String
    let hijriYear: String
    let hijriMonthAr: String
    let weekday: String
    let gregorianDate: String

    static let placeholder = HijriDateEntry(
        date: Date(),
        hijriDay: "14",
        hijriMonth: "Safar",
        hijriYear: "1448 AH",
        hijriMonthAr: "صفر",
        weekday: "Friday",
        gregorianDate: "Fri, Jul 24"
    )
}

struct VerseOfTheDayEntry: TimelineEntry {
    let date: Date
    let arabic: String
    let english: String
    let reference: String

    static let placeholder = VerseOfTheDayEntry(
        date: Date(),
        arabic: "إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا",
        english: "Indeed, with hardship comes ease.",
        reference: "Ash-Sharh 94:6"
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

private func parsePrayerDate(timeStr: String, on baseDate: Date) -> Date? {
    let parts = timeStr.split(separator: ":")
    guard parts.count == 2,
          let hour = Int(parts[0]),
          let minute = Int(parts[1]) else { return nil }
    var components = Calendar.current.dateComponents([.year, .month, .day], from: baseDate)
    components.hour = hour
    components.minute = minute
    components.second = 0
    return Calendar.current.date(from: components)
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

    static func prayerTimes(for targetDate: Date = Date()) -> PrayerTimesEntry {
        let dict = jsonDict(forKey: "sajdeen_prayer_times") ?? jsonDict(forKey: "SajdeenPrayerWidgetData")
        guard let d = dict else { return .placeholder }

        let fajrStr    = d["fajr"]    as? String ?? "05:00"
        let dhuhrStr   = d["dhuhr"]   as? String ?? "12:00"
        let asrStr     = d["asr"]     as? String ?? "15:15"
        let maghribStr = d["maghrib"] as? String ?? "18:00"
        let ishaStr    = d["isha"]    as? String ?? "19:30"

        let items: [(key: String, name: String, timeStr: String, icon: String)] = [
            ("fajr",    "Fajr",    fajrStr,    "🌅"),
            ("dhuhr",   "Dhuhr",   dhuhrStr,   "☀️"),
            ("asr",     "Asr",     asrStr,     "🌤"),
            ("maghrib", "Maghrib", maghribStr, "🌇"),
            ("isha",    "Isha",    ishaStr,    "🌙"),
        ]

        var parsedList: [(key: String, name: String, date: Date, timeStr: String, icon: String)] = []
        for item in items {
            if let dateObj = parsePrayerDate(timeStr: item.timeStr, on: targetDate) {
                parsedList.append((key: item.key, name: item.name, date: dateObj, timeStr: item.timeStr, icon: item.icon))
            }
        }

        var currentKey: String? = nil
        var nextItem: (key: String, name: String, date: Date, timeStr: String, icon: String)? = nil

        for item in parsedList {
            if targetDate >= item.date {
                currentKey = item.key
            } else if nextItem == nil && targetDate < item.date {
                nextItem = item
            }
        }

        // If past Isha, next is Fajr tomorrow
        if nextItem == nil, let tomorrow = Calendar.current.date(byAdding: .day, value: 1, to: targetDate),
           let fajrTomorrow = parsePrayerDate(timeStr: fajrStr, on: tomorrow) {
            nextItem = (key: "fajr", name: "Fajr", date: fajrTomorrow, timeStr: fajrStr, icon: "🌅")
        }

        let nextName = nextItem?.name ?? (d["nextPrayerName"] as? String ?? "Fajr")
        let nextTime = nextItem?.timeStr ?? (d["nextPrayerTime"] as? String ?? "--:--")
        let nextDate = nextItem?.date ?? targetDate

        let diffSec = max(0, Int(nextDate.timeIntervalSince(targetDate)))
        let totalMins = diffSec / 60
        let hours = totalMins / 60
        let mins = totalMins % 60
        let countdownStr = String(format: "%02d:%02d", hours, mins)

        var rows: [PrayerRowData] = []
        for p in items {
            rows.append(PrayerRowData(
                name:      p.name,
                time:      p.timeStr,
                isCurrent: p.key == currentKey,
                isNext:    p.key == (nextItem?.key ?? "fajr"),
                icon:      p.icon
            ))
        }

        return PrayerTimesEntry(
            date: targetDate,
            nextPrayerName: nextName,
            nextPrayerTime: nextTime,
            countdown:      countdownStr,
            hijriDate:      d["hijriDate"] as? String ?? "1448 H",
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

    static func hijriDate() -> HijriDateEntry {
        guard let d = jsonDict(forKey: "sajdeen_hijri_date") else { return .placeholder }
        return HijriDateEntry(
            date: Date(),
            hijriDay:      d["hijriDay"]      as? String ?? "14",
            hijriMonth:    d["hijriMonth"]    as? String ?? "Safar",
            hijriYear:     d["hijriYear"]     as? String ?? "1448 AH",
            hijriMonthAr:  d["hijriMonthAr"]  as? String ?? "صفر",
            weekday:       d["weekday"]       as? String ?? "Friday",
            gregorianDate: d["gregorianDate"] as? String ?? "Fri, Jul 24"
        )
    }

    static func verseOfTheDay() -> VerseOfTheDayEntry {
        guard let d = jsonDict(forKey: "sajdeen_verse_of_the_day") else { return .placeholder }
        return VerseOfTheDayEntry(
            date: Date(),
            arabic:    d["arabic"]    as? String ?? "إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا",
            english:   d["english"]   as? String ?? "Indeed, with hardship comes ease.",
            reference: d["reference"] as? String ?? "Ash-Sharh 94:6"
        )
    }
}
