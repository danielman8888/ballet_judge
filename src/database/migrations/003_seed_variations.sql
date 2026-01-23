-- Seed data for variations library
-- Adds 15 common ballet variations with technical requirements

INSERT INTO variations (name, composer, ballet, technical_elements, expected_duration) VALUES
  (
    'Black Swan Variation',
    'Pyotr Ilyich Tchaikovsky',
    'Swan Lake',
    ARRAY['turnout', 'extension', 'balance', 'fouettés', 'musicality', 'dramatic expression'],
    150
  ),
  (
    'Kitri Variation (Act I)',
    'Ludwig Minkus',
    'Don Quixote',
    ARRAY['speed', 'precision', 'batterie', 'épaulement', 'musicality', 'playful character'],
    120
  ),
  (
    'Gamzatti Variation',
    'Ludwig Minkus',
    'La Bayadère',
    ARRAY['balance', 'extension', 'port de bras', 'turnout', 'sustained control', 'regal bearing'],
    135
  ),
  (
    'Lilac Fairy Variation',
    'Pyotr Ilyich Tchaikovsky',
    'The Sleeping Beauty',
    ARRAY['balance', 'sustained control', 'port de bras', 'musicality', 'grace', 'épaulement'],
    140
  ),
  (
    'Odette Variation (Act II)',
    'Pyotr Ilyich Tchaikovsky',
    'Swan Lake',
    ARRAY['balance', 'port de bras', 'extension', 'sustained control', 'lyrical quality', 'musicality'],
    145
  ),
  (
    'Paquita Variation (Marius Petipa)',
    'Ludwig Minkus',
    'Paquita',
    ARRAY['speed', 'precision', 'batterie', 'turnout', 'musicality', 'clarity'],
    90
  ),
  (
    'Fairy of the Crystal Fountain',
    'Pyotr Ilyich Tchaikovsky',
    'The Sleeping Beauty',
    ARRAY['speed', 'precision', 'batterie', 'musicality', 'lightness', 'clarity'],
    75
  ),
  (
    'Esmeralda Variation',
    'Cesare Pugni',
    'La Esmeralda',
    ARRAY['speed', 'batterie', 'turnout', 'musicality', 'dramatic flair', 'precision'],
    110
  ),
  (
    'Nikiya Variation (Act I)',
    'Ludwig Minkus',
    'La Bayadère',
    ARRAY['balance', 'extension', 'port de bras', 'sustained control', 'lyrical quality', 'musicality'],
    130
  ),
  (
    'Gulnare Variation',
    'Riccardo Drigo',
    'Le Corsaire',
    ARRAY['speed', 'precision', 'batterie', 'musicality', 'playful character', 'clarity'],
    95
  ),
  (
    'Medora Variation',
    'Adolphe Adam',
    'Le Corsaire',
    ARRAY['balance', 'extension', 'turnout', 'port de bras', 'grace', 'musicality'],
    125
  ),
  (
    'Swanilda Variation (Act I)',
    'Léo Delibes',
    'Coppélia',
    ARRAY['speed', 'precision', 'musicality', 'playful character', 'lightness', 'clarity'],
    105
  ),
  (
    'Aurora Variation (Act III)',
    'Pyotr Ilyich Tchaikovsky',
    'The Sleeping Beauty',
    ARRAY['balance', 'extension', 'turnout', 'sustained control', 'grace', 'musicality'],
    155
  ),
  (
    'Giselle Variation (Act I)',
    'Adolphe Adam',
    'Giselle',
    ARRAY['lightness', 'balance', 'port de bras', 'musicality', 'innocent character', 'grace'],
    120
  ),
  (
    'Fairy Doll Variation',
    'Josef Bayer',
    'The Fairy Doll',
    ARRAY['precision', 'balance', 'musicality', 'playful character', 'clarity', 'lightness'],
    100
  ),
  (
    'Lise Variation (Ribbon)',
    'Ferdinand Hérold',
    'La Fille Mal Gardée',
    ARRAY['balance', 'port de bras', 'musicality', 'playful character', 'grace', 'coordination'],
    115
  );

-- Verify the seed data was inserted
SELECT COUNT(*) as variation_count FROM variations;

