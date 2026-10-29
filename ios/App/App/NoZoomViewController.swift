import UIKit
import Capacitor
import WebKit

class NoZoomViewController: CAPBridgeViewController {

    override func viewDidLoad() {
        super.viewDidLoad()

        webView?.scrollView.minimumZoomScale = 1.0
        webView?.scrollView.maximumZoomScale = 1.0
        webView?.scrollView.bouncesZoom = false
    }
}
