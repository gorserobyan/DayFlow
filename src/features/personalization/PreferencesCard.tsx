import { UserRound } from 'lucide-react';
import { usePreferencesStore } from '@/store';
import { Card, CardHeader, Field, SegmentedControl, TextInput } from '@/components/common';

export function PreferencesCard() {
  const { preferences, updatePreferences } = usePreferencesStore();
  return (
    <Card>
      <CardHeader title="Preferences" icon={<UserRound className="size-4" />} />
      <div className="grid gap-4 p-5">
        <Field label="Your name" hint="Used in the dashboard greeting.">
          {(p) => <TextInput {...p} value={preferences.name} maxLength={40} placeholder="e.g. Alex" onChange={(e) => updatePreferences({ name: e.target.value })} />}
        </Field>
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-zinc-700">Week starts on</span>
          <SegmentedControl
            label="Week starts on"
            value={String(preferences.weekStartsOn)}
            onChange={(v) => updatePreferences({ weekStartsOn: v === '0' ? 0 : 1 })}
            options={[
              { value: '1', label: 'Monday' },
              { value: '0', label: 'Sunday' },
            ]}
          />
        </div>
      </div>
    </Card>
  );
}
