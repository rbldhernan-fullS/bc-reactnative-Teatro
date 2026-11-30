// ===== SEMANA 01 · INICIO =====
import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
// ===== SEMANA 01 · FIN =====
// ===== SEMANA 04 · INICIO =====
import { SaveButton } from './SaveButton';
import { PressableCard } from './PressableCard';
// ===== SEMANA 04 · FIN =====
// ===== SEMANA 02 · INICIO =====
import type { Item } from '../types';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SIZES } from '../theme';
// ===== SEMANA 02 · FIN =====

// ===== SEMANA 01 · INICIO =====
interface ItemCardProps {
  item: Item;
  onPress: (item: Item) => void;
  // ===== SEMANA 04 · INICIO =====
  saved: boolean;
  onToggleSave: (id: string) => void;
  // ===== SEMANA 04 · FIN =====
}

export const ItemCard = React.memo(function ItemCard({
  item,
  onPress,
  // ===== SEMANA 04 · INICIO =====
  saved,
  onToggleSave,
  // ===== SEMANA 04 · FIN =====
}: ItemCardProps): React.JSX.Element {
  // ===== SEMANA 04 · INICIO =====
  return (
    <PressableCard
      layoutStyle={styles.cardLayout}
      cardStyle={styles.card}
      pressedStyle={styles.cardPressed}
      onPress={() => onPress(item)}
      label={`Obra ${item.name}, género ${item.genre}, precio ${item.price} pesos`}
      action={
        <SaveButton
          name={item.name}
          saved={saved}
          onPress={() => onToggleSave(item.id)}
          style={styles.saveOverlay}
        />
      }
    >
      {/* ===== SEMANA 04 · FIN ===== */}
      {/* ===== SEMANA 02 · INICIO ===== */}
      <View style={styles.imageWrapper}>
        <Image source={{ uri: item.imageUri }} style={styles.cardImage} resizeMode="cover" />
        <View style={styles.genreBadge}>
          <Text style={styles.genreBadgeText}>{item.genre}</Text>
        </View>

        <View style={styles.ratingBadge}>
          <Text style={styles.ratingBadgeText}>★ {item.rating.toFixed(1)}</Text>
        </View>
      </View>
      {/* ===== SEMANA 02 · FIN ===== */}

      <View style={styles.cardBody}>
        {/* ===== SEMANA 02 · INICIO ===== */}
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.name}
        </Text>

        <Text style={styles.cardSubtitle} numberOfLines={1}>
          {item.subtitle}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>🏛 {item.hall}</Text>
          <Text style={styles.metaDot}>•</Text>
          <Text style={styles.metaText}>⏳ {item.duration}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>📅 {item.date}</Text>
          <Text style={styles.metaDot}>•</Text>
          <Text style={styles.metaText}>🕒 {item.time}</Text>
        </View>

        <View style={styles.divider} />
        {/* ===== SEMANA 02 · FIN ===== */}

        <View style={styles.cardFooter}>
          <View style={styles.seatsContainer}>
            <Text style={styles.seatsLabel}>Disponibles</Text>
            <Text style={styles.seatsValue}>{item.availableSeats} butacas</Text>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>Entrada general</Text>
            <Text style={styles.priceValue}>${item.price.toLocaleString('es-CO')} COP</Text>
          </View>
        </View>
      </View>
      {/* ===== SEMANA 04 · INICIO ===== */}
    </PressableCard>
  );
  // ===== SEMANA 04 · FIN =====
});

const styles = StyleSheet.create({
  // ===== SEMANA 04 · INICIO =====
  cardLayout: { marginHorizontal: SPACING.base, marginVertical: SPACING.xs },
  // ===== SEMANA 04 · FIN =====
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  cardPressed: {
    backgroundColor: COLORS.surfaceAlt,
    opacity: 0.9,
    transform: [{ scale: SIZES.pressedScale }],
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: SIZES.cardImageHeight,
    backgroundColor: COLORS.borderLight,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  genreBadge: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  genreBadgeText: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.accent,
    textTransform: 'uppercase',
    letterSpacing: TYPOGRAPHY.letterSpacing.wide,
  },
  ratingBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.overlay,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  ratingBadgeText: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.accent,
  },
  // ===== SEMANA 04 · INICIO =====
  saveOverlay: { position: 'absolute', right: SPACING.sm, top: SIZES.cardImageHeight - 48 },
  // ===== SEMANA 04 · FIN =====
  cardBody: {
    padding: SPACING.base,
    gap: SPACING.xs,
  },
  cardTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textPrimary,
  },
  cardSubtitle: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  metaText: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textMuted,
  },
  metaDot: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textMuted,
    marginHorizontal: SPACING.xxs,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: SPACING.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seatsContainer: {
    flexDirection: 'column',
  },
  seatsLabel: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textMuted,
  },
  seatsValue: {
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textSecondary,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceLabel: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textMuted,
  },
  priceValue: {
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.accent,
  },
});
// ===== SEMANA 01 · FIN =====
