import WidgetKit
import SwiftUI

/// Single entry point that registers all four Sajdeen widgets.
@main
struct SajdeenWidgetBundle: WidgetBundle {
    var body: some Widget {
        ContinueReadingWidget()
        KhatmaWidget()
        PrayerTimesWidget()
        StreakWidget()
    }
}
