/* eslint-disable react-native/no-inline-styles -- geometry is derived from the icon size prop */
import { StyleSheet, View } from 'react-native';

export type IconName =
  | 'home'
  | 'search'
  | 'requests'
  | 'profile'
  | 'heart'
  | 'shield'
  | 'location'
  | 'bell'
  | 'edit'
  | 'settings'
  | 'help'
  | 'logout'
  | 'sun'
  | 'moon'
  | 'check'
  | 'plus'
  | 'arrow'
  | 'trash'
  | 'sparkle';

interface Props {
  name: IconName;
  color: string;
  size?: number;
  stroke?: number;
}

/**
 * Lightweight monochrome icons drawn with Views. Keeping them dependency-free
 * avoids native font linking and lets every glyph inherit the active theme.
 */
export function AppIcon({ name, color, size = 24, stroke = 1.8 }: Props) {
  const s = size;
  const w = stroke;
  const box = { width: s, height: s };
  const border = { borderColor: color, borderWidth: w };

  const line = (style: object, key?: string) => (
    <View key={key} style={[{ backgroundColor: color, borderRadius: w / 2 }, style]} />
  );

  switch (name) {
    case 'home':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={[
              {
                position: 'absolute',
                top: s * 0.2,
                width: s * 0.56,
                height: s * 0.56,
                borderTopWidth: w,
                borderLeftWidth: w,
                borderColor: color,
                borderTopLeftRadius: s * 0.06,
                transform: [{ rotate: '45deg' }],
              },
            ]}
          />
          <View
            style={[
              {
                position: 'absolute',
                bottom: s * 0.1,
                width: s * 0.56,
                height: s * 0.38,
                borderWidth: w,
                borderTopWidth: 0,
                borderColor: color,
                borderBottomLeftRadius: s * 0.08,
                borderBottomRightRadius: s * 0.08,
              },
            ]}
          />
        </View>
      );

    case 'search':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={{
              position: 'absolute',
              top: s * 0.12,
              left: s * 0.1,
              width: s * 0.56,
              height: s * 0.56,
              borderRadius: s * 0.28,
              ...border,
            }}
          />
          {line(
            {
              position: 'absolute',
              right: s * 0.12,
              bottom: s * 0.14,
              width: w,
              height: s * 0.28,
              transform: [{ rotate: '-45deg' }],
            },
            'handle',
          )}
        </View>
      );

    case 'requests':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={{
              position: 'absolute',
              top: s * 0.18,
              width: s * 0.62,
              height: s * 0.7,
              borderRadius: s * 0.1,
              ...border,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: s * 0.1,
              width: s * 0.26,
              height: s * 0.14,
              borderRadius: s * 0.04,
              backgroundColor: color,
            }}
          />
          {[0.36, 0.5, 0.64].map((top, index) =>
            line(
              {
                position: 'absolute',
                top: s * top,
                left: s * 0.28,
                width: s * 0.34,
                height: w,
              },
              `line-${index}`,
            ),
          )}
        </View>
      );

    case 'profile':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={{
              position: 'absolute',
              top: s * 0.12,
              width: s * 0.32,
              height: s * 0.32,
              borderRadius: s * 0.16,
              ...border,
            }}
          />
          <View
            style={{
              position: 'absolute',
              bottom: s * 0.1,
              width: s * 0.64,
              height: s * 0.34,
              borderRadius: s * 0.28,
              ...border,
            }}
          />
        </View>
      );

    case 'heart':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={{
              position: 'absolute',
              left: s * 0.12,
              top: s * 0.16,
              width: s * 0.38,
              height: s * 0.38,
              borderRadius: s * 0.19,
              backgroundColor: color,
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: s * 0.12,
              top: s * 0.16,
              width: s * 0.38,
              height: s * 0.38,
              borderRadius: s * 0.19,
              backgroundColor: color,
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: s * 0.4,
              width: s * 0.46,
              height: s * 0.46,
              backgroundColor: color,
              transform: [{ rotate: '45deg' }],
            }}
          />
        </View>
      );

    case 'shield':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={{
              position: 'absolute',
              top: s * 0.12,
              width: s * 0.62,
              height: s * 0.72,
              borderTopLeftRadius: s * 0.31,
              borderTopRightRadius: s * 0.31,
              borderBottomLeftRadius: s * 0.12,
              borderBottomRightRadius: s * 0.12,
              ...border,
            }}
          />
          {line({ position: 'absolute', top: s * 0.46, left: s * 0.32, width: s * 0.12, height: w, transform: [{ rotate: '55deg' }] }, 'a')}
          {line({ position: 'absolute', top: s * 0.54, left: s * 0.42, width: s * 0.2, height: w, transform: [{ rotate: '-50deg' }] }, 'b')}
        </View>
      );

    case 'location':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={{
              position: 'absolute',
              top: s * 0.12,
              width: s * 0.58,
              height: s * 0.58,
              borderRadius: s * 0.29,
              ...border,
            }}
          />
          <View
            style={{
              position: 'absolute',
              bottom: s * 0.12,
              width: s * 0.22,
              height: s * 0.22,
              backgroundColor: color,
              transform: [{ rotate: '45deg' }],
            }}
          />
        </View>
      );

    case 'bell':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={{
              position: 'absolute',
              top: s * 0.26,
              width: s * 0.6,
              height: s * 0.5,
              borderTopLeftRadius: s * 0.28,
              borderTopRightRadius: s * 0.28,
              borderBottomLeftRadius: s * 0.08,
              borderBottomRightRadius: s * 0.08,
              ...border,
            }}
          />
          <View style={{ position: 'absolute', top: s * 0.16, width: s * 0.16, height: s * 0.16, borderRadius: s * 0.08, ...border }} />
          {line({ position: 'absolute', bottom: s * 0.14, width: s * 0.28, height: w }, 'clapper')}
        </View>
      );

    case 'edit':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={{
              position: 'absolute',
              top: s * 0.3,
              width: s * 0.5,
              height: s * 0.44,
              borderRadius: s * 0.06,
              ...border,
            }}
          />
          {line({ position: 'absolute', top: s * 0.2, right: s * 0.1, width: w, height: s * 0.34, transform: [{ rotate: '45deg' }] }, 'pen')}
        </View>
      );

    case 'settings':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View style={{ position: 'absolute', width: s * 0.26, height: s * 0.26, borderRadius: s * 0.13, ...border }} />
          {[0, 45, 90, 135].map(angle =>
            line(
              {
                position: 'absolute',
                width: w,
                height: s * 0.18,
                transform: [{ rotate: `${angle}deg` }],
              },
              `ray-${angle}`,
            ),
          )}
        </View>
      );

    case 'help':
      return (
        <View style={[box, styles.center, { borderWidth: w, borderColor: color, borderRadius: s / 2 }]} importantForAccessibility="no-hide-descendants">
          <View style={{ width: s * 0.12, height: s * 0.12, borderRadius: s * 0.06, backgroundColor: color }} />
        </View>
      );

    case 'logout':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View style={{ position: 'absolute', left: s * 0.1, width: s * 0.5, height: s * 0.66, borderRadius: s * 0.1, ...border }} />
          {line({ position: 'absolute', right: s * 0.12, width: s * 0.3, height: w }, 'shaft')}
          {line({ position: 'absolute', right: s * 0.16, top: s * 0.38, width: s * 0.16, height: w, transform: [{ rotate: '45deg' }] }, 'tip')}
        </View>
      );

    case 'sun':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View style={{ position: 'absolute', width: s * 0.34, height: s * 0.34, borderRadius: s * 0.17, ...border }} />
          {[0, 45, 90, 135].map(angle =>
            line(
              {
                position: 'absolute',
                width: w,
                height: s * 0.86,
                transform: [{ rotate: `${angle}deg` }],
              },
              `ray-${angle}`,
            ),
          )}
        </View>
      );

    case 'moon':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View
            style={{
              position: 'absolute',
              width: s * 0.66,
              height: s * 0.66,
              borderRadius: s * 0.33,
              borderWidth: w,
              borderColor: color,
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: s * 0.14,
              top: s * 0.14,
              width: s * 0.4,
              height: s * 0.4,
              borderRadius: s * 0.2,
              borderWidth: w,
              borderColor: color,
            }}
          />
        </View>
      );

    case 'check':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          {line({ position: 'absolute', top: s * 0.52, left: s * 0.18, width: s * 0.24, height: w, transform: [{ rotate: '50deg' }] }, 'a')}
          {line({ position: 'absolute', top: s * 0.6, left: s * 0.38, width: s * 0.46, height: w, transform: [{ rotate: '-45deg' }] }, 'b')}
        </View>
      );

    case 'plus':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          {line({ position: 'absolute', width: s * 0.62, height: w }, 'h')}
          {line({ position: 'absolute', width: w, height: s * 0.62 }, 'v')}
        </View>
      );

    case 'arrow':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          {line({ position: 'absolute', width: s * 0.64, height: w }, 'shaft')}
          {line({ position: 'absolute', right: s * 0.18, top: s * 0.34, width: s * 0.22, height: w, transform: [{ rotate: '45deg' }] }, 'head')}
          {line({ position: 'absolute', right: s * 0.18, bottom: s * 0.34, width: s * 0.22, height: w, transform: [{ rotate: '-45deg' }] }, 'head2')}
        </View>
      );

    case 'trash':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          {line({ position: 'absolute', top: s * 0.14, width: s * 0.2, height: w }, 'handle')}
          {line({ position: 'absolute', top: s * 0.24, width: s * 0.58, height: w }, 'lid')}
          <View
            style={{
              position: 'absolute',
              top: s * 0.32,
              width: s * 0.42,
              height: s * 0.5,
              borderWidth: w,
              borderTopWidth: 0,
              borderColor: color,
              borderBottomLeftRadius: s * 0.08,
              borderBottomRightRadius: s * 0.08,
            }}
          />
          {line({ position: 'absolute', top: s * 0.4, left: s * 0.42, width: w, height: s * 0.3 }, 'slot-a')}
          {line({ position: 'absolute', top: s * 0.4, left: s * 0.58, width: w, height: s * 0.3 }, 'slot-b')}
        </View>
      );

    case 'sparkle':
      return (
        <View style={[box, styles.center]} importantForAccessibility="no-hide-descendants">
          <View style={{ position: 'absolute', width: s * 0.3, height: s * 0.3, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
          <View style={{ position: 'absolute', right: s * 0.08, top: s * 0.08, width: s * 0.12, height: s * 0.12, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
