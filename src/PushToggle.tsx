// src/components/PushToggle.tsx
import { useEffect, useState } from 'react';
import OneSignal from 'react-onesignal';

export default function PushToggle() {
    const [permission, setPermission] = useState<boolean | null>(null);
    const [optedIn, setOptedIn] = useState<boolean | null | undefined>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        // seed state
        setPermission(OneSignal.Notifications.permission);
        setOptedIn(OneSignal.User.PushSubscription.optedIn);

        // listen for native permission changes
        const onPerm = (p: boolean) => setPermission(p);
        OneSignal.Notifications.addEventListener('permissionChange', onPerm);

        // listen for subscription changes (token/ID/optedIn)
        const onSub = (ev: {
            previous: { optedIn: boolean | null };
            current: { optedIn: boolean | null };
        }) => setOptedIn(ev.current.optedIn ?? null);

        OneSignal.User.PushSubscription.addEventListener('change', onSub);

        return () => {
            OneSignal.Notifications.removeEventListener('permissionChange', onPerm);
            OneSignal.User.PushSubscription.removeEventListener('change', onSub);
        };
    }, []);

    const enable = async () => {
        try {
            setBusy(true);
            // If the site doesn't have permission yet, ask for it
            if (!OneSignal.Notifications.permission) {
                await OneSignal.Notifications.requestPermission();
            }
            // Flip the OneSignal subscription state to "subscribed"
            await OneSignal.User.PushSubscription.optIn();
        } finally {
            setBusy(false);
        }
    };

    const disable = async () => {
        try {
            setBusy(true);
            await OneSignal.User.PushSubscription.optOut();
        } finally {
            setBusy(false);
        }
    };

    const promptWithSlidedown = async () => {
        // Nice UX: soft prompt + native prompt (useful while testing)
        await OneSignal.Slidedown.promptPush({ force: true });
    };

    return (
        <div style={{ fontFamily: 'system-ui', padding: 16 }}>
            <h2>Web Push</h2>
            <p>
                Permission: {permission === null ? '…' : permission ? 'granted' : 'blocked/not asked'}
                {'  '}| Subscribed: {optedIn === null ? '…' : optedIn ? 'yes' : 'no'}
            </p>

            <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={enable} disabled={busy || optedIn === true}>
                    Enable notifications
                </button>
                <button onClick={disable} disabled={busy || optedIn === false}>
                    Disable notifications
                </button>
                <button onClick={promptWithSlidedown} disabled={busy}>
                    Show prompt (slidedown)
                </button>
            </div>
        </div>
    );
}
