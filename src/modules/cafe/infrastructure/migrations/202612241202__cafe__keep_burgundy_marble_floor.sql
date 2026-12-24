-- The checkered marble floor now comes in five colors, and its own key becomes the sienna one
-- (docs/decisions/decoracao.md, 2026-12-24). Whoever has it down keeps the burgundy they chose.
update cafe.cafes
   set floor_key = 'piso_marmore_xadrez_vinho'
 where floor_key = 'piso_marmore_xadrez';
