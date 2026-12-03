#!/bin/bash
# iOS 离线/无签名构建（模拟器 .app，不做需 Developer Team 的 archive/IPA）
# 解决本机三个环境问题：Homebrew Rust 缺 iOS target、SwiftPM 联网 clone 失败、无 Apple Developer Team。
# 用法：bash scripts/ios-build-offline.sh
set -e
cd "$(dirname "$0")/.."

# 1) 强制用 rustup 工具链（Homebrew 的 rustc/cargo 在 PATH 前面且没有 iOS std）
export PATH="$HOME/.cargo/bin:$PATH"
export RUSTUP_TOOLCHAIN=stable

# 2) 让 SwiftPM 的 swift-rs 缓存仓库走本地，避免 build script 联网 clone github.com
REPO="$HOME/Library/Caches/org.swift.swiftpm/repositories/swift-rs-16819c90"
if [ -d "$REPO" ]; then
  rm -f "$REPO/FETCH_HEAD"
  git -C "$REPO" remote set-url origin "$REPO" 2>/dev/null || true
fi

# 3) 先用 tauri 生成 Rust 静态库（rust-build 阶段）；archive 因无签名会失败，忽略其退出码
#    真正产物由下面 xcodebuild 直接 build 生成
npx tauri ios build --target aarch64-sim --ci > /tmp/dsh-ios-tauri-build.log 2>&1 || true

# 4) xcodebuild 直接构建模拟器 .app（不做 archive，无需 Developer Team）
xcodebuild \
  -scheme dsh-mobile_iOS \
  -workspace src-tauri/gen/apple/dsh-mobile.xcodeproj/project.xcworkspace \
  -sdk iphonesimulator \
  -configuration release \
  -destination 'platform=iOS Simulator,name=iPhone Air' \
  ARCHS=x86_64 \
  -allowProvisioningUpdates \
  CODE_SIGNING_ALLOWED=NO \
  build

echo "模拟器 .app 已生成：~/Library/Developer/Xcode/DerivedData/dsh-mobile-*/Build/Products/release-iphonesimulator/DSH Mobile.app"
