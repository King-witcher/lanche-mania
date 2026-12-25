-- Each color of a floor or wall is now bought on its own (docs/decisions/decoracao.md, 2026-12-24).
-- cafe.owned_surfaces used to keep only the key the shop sells, worth every color: whoever bought one
-- was promised them all, so they get a row for each.
insert into cafe.owned_surfaces (player_id, surface_key, acquired_at)
select owned.player_id, colors.color_key, owned.acquired_at
  from cafe.owned_surfaces owned
  join (values
         ('piso_porcelanato', 'piso_porcelanato_cinza'),
         ('piso_porcelanato', 'piso_porcelanato_grafite'),
         ('piso_xadrez', 'piso_xadrez_verde'),
         ('piso_xadrez', 'piso_xadrez_vermelho'),
         ('piso_xadrez', 'piso_xadrez_azul'),
         ('piso_piquenique', 'piso_piquenique_azul'),
         ('piso_piquenique', 'piso_piquenique_verde'),
         ('piso_octogono', 'piso_octogono_vermelho'),
         ('piso_octogono', 'piso_octogono_verde'),
         ('piso_xadrez_miudo', 'piso_xadrez_miudo_rosa'),
         ('piso_xadrez_miudo', 'piso_xadrez_miudo_grafite'),
         ('piso_lajota', 'piso_lajota_cinza'),
         ('piso_lajota', 'piso_lajota_areia'),
         ('piso_granilite', 'piso_granilite_menta'),
         ('piso_granilite', 'piso_granilite_grafite'),
         ('piso_colmeia', 'piso_colmeia_azul'),
         ('piso_colmeia', 'piso_colmeia_rosa'),
         ('piso_marmore_xadrez', 'piso_marmore_xadrez_vinho'),
         ('piso_marmore_xadrez', 'piso_marmore_xadrez_preto'),
         ('piso_marmore_xadrez', 'piso_marmore_xadrez_verde'),
         ('piso_marmore_xadrez', 'piso_marmore_xadrez_azul'),
         ('parede_mdf', 'parede_mdf_cinza'),
         ('parede_mdf', 'parede_mdf_grafite'),
         ('parede_mdf', 'parede_mdf_cimento'),
         ('parede_poa', 'parede_poa_azul'),
         ('parede_poa', 'parede_poa_coral'),
         ('parede_listrada', 'parede_listrada_azul'),
         ('parede_listrada', 'parede_listrada_verde'),
         ('parede_listrada', 'parede_listrada_bege'),
         ('parede_raminhos', 'parede_raminhos_branco'),
         ('parede_boiserie', 'parede_boiserie_marfim'),
         ('parede_boiserie', 'parede_boiserie_salvia'),
         ('parede_boiserie', 'parede_boiserie_azul'),
         ('parede_boiserie', 'parede_boiserie_grafite'),
         ('parede_lambri', 'parede_lambri_azul'),
         ('parede_lambri', 'parede_lambri_verde'),
         ('parede_lambri', 'parede_lambri_mostarda'),
         ('parede_lambri', 'parede_lambri_rosa'),
         ('parede_metro', 'parede_metro_verde'),
         ('parede_metro', 'parede_metro_preto'),
         ('parede_arcos', 'parede_arcos_turquesa'),
         ('parede_arcos', 'parede_arcos_oliva'),
         ('parede_ripada', 'parede_ripada_nogueira'),
         ('parede_ripada', 'parede_ripada_preto'),
         ('parede_jardim_vertical', 'parede_jardim_vertical_madeira'),
         ('parede_palacio', 'parede_palacio_verde')
       ) as colors (model_key, color_key) on colors.model_key = owned.surface_key
on conflict do nothing;

-- The key of the wall with moldings becomes the off-white one, and the pink leaves the game: whoever
-- uses the sage keeps it, and the pink turns into the ivory, the closest of the new ones.
update cafe.cafes set wall_key = 'parede_boiserie_salvia' where wall_key = 'parede_boiserie';
update cafe.cafes set wall_key = 'parede_boiserie_marfim' where wall_key = 'parede_boiserie_rose';
