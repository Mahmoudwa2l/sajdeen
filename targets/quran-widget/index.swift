import WidgetKit
import SwiftUI

/// Single entry point registering the Prayer Times widget.
@main
struct SajdeenWidgetBundle: WidgetBundle {
    var body: some Widget {
        PrayerTimesWidget()
    }
}
