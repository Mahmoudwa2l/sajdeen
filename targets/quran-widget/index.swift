import WidgetKit
import SwiftUI

/// Single entry point registering Prayer Times, Continue Reading, Streak, Hijri, and Verse of the Day widgets.
@main
struct SajdeenWidgetBundle: WidgetBundle {
    var body: some Widget {
        PrayerTimesWidget()
        ContinueReadingWidget()
        StreakWidget()
        HijriWidget()
        VerseOfTheDayWidget()
    }
}
