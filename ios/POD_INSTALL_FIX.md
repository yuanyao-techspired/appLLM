# Fix for Boost Pod Installation Issue

If you encounter a checksum error when running `pod install`, follow these steps:

## Quick Fix

1. **Update the boost podspec checksum**:
   ```bash
   # The checksum in the podspec may be outdated
   # Update it to match the actual downloaded file
   ```

2. **Or manually fix the podspec**:
   Edit `node_modules/react-native/third-party-podspecs/boost.podspec`
   
   Change line 14 from:
   ```ruby
   :sha256 => '6478edfe2f3305127cffe8caf73ea0176c53769f4bf1585be237eb30798c3b8e'
   ```
   
   To:
   ```ruby
   :sha256 => '1c162b579a423fa6876c6c5bc16d39ab4bc05e28898977a0a6af345f523f6357'
   ```

3. **Then run**:
   ```bash
   cd ios
   rm -rf Pods Podfile.lock
   pod install
   ```

## Alternative: Skip Checksum Verification (Not Recommended)

If the above doesn't work, you can temporarily modify the podspec to skip verification:

```ruby
spec.source = { :http => 'https://boostorg.jfrog.io/artifactory/main/release/1.83.0/source/boost_1_83_0.tar.bz2' }
# Remove the :sha256 line
```

**Note**: This is less secure but may work if the file is valid.

## Known Issue

This is a known issue with React Native 0.73.0 where the boost library checksum doesn't match. The file on the server may have been updated without updating the checksum in the podspec.



