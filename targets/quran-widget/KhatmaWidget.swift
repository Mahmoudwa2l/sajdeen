import SwiftUI
import WidgetKit

// MARK: - Provider

struct KhatmaProvider: TimelineProvider {
    func placeholder(in context: Context) -> KhatmaEntry { .placeholder }
    func getSnapshot(in context: Context, completion: @escaping (KhatmaEntry) -> Void) {
        completion(WidgetStore.khatma())
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<KhatmaEntry>) -> Void) {
        let entry = WidgetStore.khatma()
        let refresh = Calendar.current.date(byAdding: .hour, value: 1, to: Date())!
        completion(Timeline(entries: [entry], policy: .after(refresh)))
    }
}

// MARK: - Circular Progress Ring

struct RingView: View {
    let percentage: Double   // 0.0 – 1.0
    let size: CGFloat

    private var circumference: CGFloat { 2 * .pi * (size / 2 - 7) }

    var body: some View {
        ZStack {
            Circle()
                .stroke(Color.sajRingBg, lineWidth: 7)
            Circle()
                .trim(from: 0, to: CGFloat(percentage))
                .stroke(Color.sajGreen, style: StrokeStyle(lineWidth: 7, lineCap: .round))
                .rotationEffect(.degrees(-90))
            VStack(spacing: 0) {
                Text("\(Int(percentage * 100))%")
                    .font(.system(size: size * 0.22, weight: .bold))
                    .foregroundColor(.sajTextPri)
                Text("done")
                    .font(.system(size: size * 0.13, weight: .semibold))
                    .foregroundColor(.sajTextSec)
            }
        }
        .frame(width: size, height: size)
    }
}

// MARK: - Juz Dot Grid

struct JuzDotGrid: View {
    let total: Int      // always 30
    let completed: Int

    private let columns = Array(repeating: GridItem(.fixed(10), spacing: 3), count: 10)

    var body: some View {
        LazyVGrid(columns: columns, spacing: 3) {
            ForEach(0..<total, id: \.self) { i in
                Circle()
                    .fill(i < completed ? Color.sajGreen : Color.sajRingBg)
                    .frame(width: 10, height: 10)
            }
        }
    }
}

// MARK: - Small View

struct KhatmaSmallView: View {
    let entry: KhatmaEntry
    var body: some View {
        VStack(spacing: 8) {
            HStack(spacing: 4) {
                Image(systemName: "checkmark.circle.fill")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundColor(.sajTextSec)
                Text("KHATMA")
                    .font(.system(size: 9, weight: .bold))
                    .tracking(1)
                    .foregroundColor(.sajTextSec)
                Spacer()
            }
            RingView(percentage: entry.percentage, size: 80)
            Text("Khatma #\(entry.number)")
                .font(.system(size: 13, weight: .bold))
                .foregroundColor(.sajTextPri)
            Text("\(entry.juzCompleted) of 30 juz")
                .font(.system(size: 11))
                .foregroundColor(.sajTextSec)
        }
        .padding(14)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Medium View

struct KhatmaMediumView: View {
    let entry: KhatmaEntry
    var body: some View {
        HStack(spacing: 14) {
            RingView(percentage: entry.percentage, size: 70)
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 4) {
                    Image(systemName: "checkmark.circle.fill")
                        .font(.system(size: 10, weight: .bold))
                        .foregroundColor(.sajTextSec)
                    Text("QURAN COMPLETION")
                        .font(.system(size: 10, weight: .bold))
                        .tracking(0.8)
                        .foregroundColor(.sajTextSec)
                }
                Text("Khatma #\(entry.number)")
                    .font(.system(size: 15, weight: .bold))
                    .foregroundColor(.sajTextPri)
                Text("\(entry.juzCompleted) of 30 juz completed")
                    .font(.system(size: 11))
                    .foregroundColor(.sajTextSec)
                    .padding(.bottom, 4)
                JuzDotGrid(total: 30, completed: entry.juzCompleted)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(14)
        .widgetBackground(Color.sajCardLight)
    }
}

// MARK: - Widget

struct KhatmaWidget: Widget {
    let kind = "KhatmaWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: KhatmaProvider()) { entry in
            KhatmaWidgetEntryView(entry: entry)
                .widgetURL(URL(string: "sajdeen://khatma"))
        }
        .configurationDisplayName("Khatma Progress")
        .description("Track your Quran completion journey.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct KhatmaWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: KhatmaEntry
    var body: some View {
        switch family {
        case .systemSmall: KhatmaSmallView(entry: entry)
        default:           KhatmaMediumView(entry: entry)
        }
    }
}
