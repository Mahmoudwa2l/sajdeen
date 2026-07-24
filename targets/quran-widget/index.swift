import WidgetKit
import SwiftUI

/// Single entry point registering Prayer Times, Continue Reading, Streak, and Hijri Calendar widgets.
@main
struct SajdeenWidgetBundle: WidgetBundle {
    var body: some Widget {
        PrayerTimesWidget()
        ContinueReadingWidget()
        StreakWidget()
        HijriWidget()
    }
}
