import Capacitor
import LocalAuthentication
import UIKit

/// Face ID or Touch ID for the app's lock, and a plain cover over the pages in the app switcher while the lock is on.
@objc(Guard)
class Guard: CAPPlugin, CAPBridgedPlugin {
    let identifier = "Guard"
    let jsName = "Guard"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "can", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scan", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "langs", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cover", returnType: CAPPluginReturnPromise)
    ]
    private var covering = UserDefaults.standard.bool(forKey: "guard-cover")
    private var sheet: UIView?

    override func load() {
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(hide), name: UIApplication.willResignActiveNotification, object: nil)
        center.addObserver(self, selector: #selector(show), name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    @objc func can(_ call: CAPPluginCall) {
        call.resolve(["ok": LAContext().canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil)])
    }

    @objc func langs(_ call: CAPPluginCall) {
        call.resolve(["list": Locale.preferredLanguages])
    }

    @objc func scan(_ call: CAPPluginCall) {
        let context = LAContext()
        context.localizedFallbackTitle = "" // the app has its own code
        context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: call.getString("reason") ?? "Dear Father") { ok, error in
            #if DEBUG
            NSLog("GUARD scan ok=%d reason=%@", ok ? 1 : 0, error.map { "\($0)" } ?? "none")
            #endif
            call.resolve(["ok": ok])
        }
    }

    @objc func cover(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            self.covering = on
            UserDefaults.standard.set(on, forKey: "guard-cover")
            call.resolve()
        }
    }

    @objc private func hide() {
        guard covering, sheet == nil, let window = bridge?.viewController?.view.window else { return }
        let view = UIView(frame: window.bounds)
        view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.backgroundColor = UIColor(red: 0x6e / 255, green: 0x12 / 255, blue: 0x35 / 255, alpha: 1)
        window.addSubview(view)
        sheet = view
    }

    @objc private func show() {
        sheet?.removeFromSuperview()
        sheet = nil
    }
}

class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(Guard())
    }
}
