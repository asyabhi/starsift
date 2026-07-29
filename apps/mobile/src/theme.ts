// Celestial-atlas palette + type, mirrored from the web app so the two clients
// feel like one product. Font family names match the keys loaded via useFonts()
// in App.tsx (see @expo-google-fonts/* packages).

export const theme = {
  ink: '#0c1030',
  ink2: '#141a44',
  ink3: '#1d2455',
  bone: '#f3ecdc',
  boneDim: 'rgba(243,236,220,0.66)',
  boneFaint: 'rgba(243,236,220,0.40)',
  brass: '#d6ab5a',
  brassSoft: 'rgba(214,171,90,0.55)',
  rose: '#e3a0a0',
  line: 'rgba(243,236,220,0.14)',
  radius: 14,
} as const;

export const fonts = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_400Regular_Italic',
  mono: 'SpaceMono_400Regular',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_600SemiBold',
} as const;
