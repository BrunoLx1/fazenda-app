export const colors = {
  verde: '#2D6A4F',
  verdeLight: '#52B788',
  verdeBg: '#D8F3DC',
  vermelho: '#C1121F',
  vermelhoBg: '#FFE5E7',
  amarelo: '#E9C46A',
  amareloBg: '#FFF3CD',
  azul: '#1B6CA8',
  azulBg: '#DBF0FF',
  cinza: '#6B7280',
  cinzaBg: '#F3F4F6',
  bg: '#F7F4EF',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textMuted: '#6B7280',
  border: '#E5E0D8',
};

export const situacaoConfig = {
  P: { label: 'Presente',     cor: colors.verde,    bg: colors.verdeBg,   fator: 1.0 },
  F: { label: 'Falta',        cor: colors.vermelho, bg: colors.vermelhoBg,fator: 0.0 },
  M: { label: 'Meia diária',  cor: '#92682A',       bg: colors.amareloBg, fator: 0.5 },
  E: { label: 'Extra',        cor: colors.azul,     bg: colors.azulBg,    fator: 1.0 },
};

export const shadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.08,
  shadowRadius: 8,
  elevation: 3,
};

export const shadowLg = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.12,
  shadowRadius: 16,
  elevation: 6,
};
