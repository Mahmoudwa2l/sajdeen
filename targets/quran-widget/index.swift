import WidgetKit
import SwiftUI

/// Single entry point registering Prayer Times and Continue Reading widgets.
@main
struct SajdeenWidgetBundle: WidgetBundle {
    var body: some Widget {
        PrayerTimesWidget()
        ContinueReadingWidget()
    }
}
