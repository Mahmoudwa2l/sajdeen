import WidgetKit
import SwiftUI

/// Single entry point registering Prayer Times, Continue Reading, and Streak widgets.
@main
struct SajdeenWidgetBundle: WidgetBundle {
    var body: some Widget {
        PrayerTimesWidget()
        ContinueReadingWidget()
        StreakWidget()
    }
}
