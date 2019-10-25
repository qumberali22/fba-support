export const AGGREGATE_CHARGE_LIST = {
  PALLETE_CHARGES: 15,
  PALLETE_LABEL_CHARGES: (4 * 0.18),
  BOX_LABEL_CHARGES: 0.22,
  MIX_2D_LABEL_CHARGES: 0.22,
  WAREHOUSE_CHARGES: 2,
  SOLD_AS_SET_CHARGES: 0.18
};

export const AGGREGATE_LIST = [{
  key: 'new_boxes',
  name: 'WAREHOUSE_CHARGES'
}, {
  key: 'sold_as_set_count',
  name: 'SOLD_AS_SET_CHARGES'
}, {
  key: 'mix_2d_labels',
  name: 'MIX_2D_LABEL_CHARGES'
}, {
  key: 'pallets',
  name: 'PALLETE_CHARGES'
}, {
  key: 'pallete_labels',
  name: 'PALLETE_LABEL_CHARGES'
}];
