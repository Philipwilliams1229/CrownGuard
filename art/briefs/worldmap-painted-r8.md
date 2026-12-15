# The painted map: the owner's eighth notes (2026-12-15)

Notes drawn on "Painted map fixes" Version 8 (picture ids `p8_*`). Drawings rendered over the real pictures are in
`art/briefs/ref/painted-r8/drawn_p8_*.png` (raw strokes beside them as `.json`). LOOK at them first. Coordinates below
are map units.

## 1. Kingshold (`p8_kh_a`, owner: crown-kingshold.js artist)

The owner: "delete these red roads, then fix the gates so they go along with the fence along the drawn white lines.
new rule, whenever there is an issue with a road and wall, the gate should always go with the wall first, no holes, no
broken adges, no walls that dont touch. Whats the point if it dont touch. and then change the roads path if necessary
to match. add road on the yellow line. interior highway type deal."

- RED (delete the road there): the road through the outer south-west gate, drawn inside the ward 691,769 -> 686,762
  and outside it 705,787 -> 697,777; at the outer east gate 835,732 -> 842,728 and the stub 848,724 -> 850,724.
- WHITE (the gate lies ALONG the wall on this line): outer south-west gate 687,772 -> 702,776; the next gate east of
  it 711,779 -> 722,781; outer east gate 846,720 -> 843,734; outer north gate 753,636 -> 768,636.
- YELLOW (new roads inside the ward, "interior highway"): a long arc from the north lane at about 747,653 round the
  north-east ward to the east bridge's lane at about 832,733; and along the south bank from 767,778 to 724,774
  (between the two south bridges).

THE NEW RULE, for every gate on every wall: the WALL decides. A gatehouse sits IN the wall's line, turned to the
wall's run at that spot, its two side towers each touching the wall end beside it: no hole, no broken edge, no wall
end that stops short. Then the road is re-pathed to pass through the gate's arch (bend it on both sides as needed).
Never turn or shift a gate off the wall to suit a road.

## 2. The long wall's gatehouse (`p8_lg_a`, owner: walls artist)

The owner circled the strip at the foot of the gatehouse (about 579,1090 .. 591,1095): "not on the ground silly."
Something that belongs up on the wall (the wall-walk's floor / near battlement strip, or the gate's deck) is being
painted on the ground in front of the gate's door. Find what it is and take it off the ground; the wall-walk must
meet the gatehouse at walk height on both sides and the door must stand on plain ground / the road.

## 3. Flat lanes everywhere (`p8_bf_c`, owner: kit roads artist)

On the Barrowfields' flat lanes: "perfect. yeah that should be the rule for roads everywhere."
Every road and lane on the map is drawn flat: one earth / paving tone with a soft dithered verge, no light edge on
one side and dark on the other (which read as 3D). Lead's reading: this is all road kinds in `mapgen/kit/roads.js`
(streets, lanes, the march), keeping each kind's own colour and width, bridges and causeways unchanged.
