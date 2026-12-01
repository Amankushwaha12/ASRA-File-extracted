#bin/sh
sudo launchctl unload /Library/LaunchDaemons/com.waves.central.InstlHelper.plist
sudo rm /Library/LaunchDaemons/com.waves.central.InstlHelper.plist
sudo rm /Library/PrivilegedHelperTools/com.waves.central.InstlHelper

disabledWavesServices=`launchctl print-disabled system | grep waves`
if [[ $disabledWavesServices == *"InstlHelper"* ]]; then
        sudo launchctl enable system/com.waves.central.InstlHelper
fi
