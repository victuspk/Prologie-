# Image prompts — Christmas Truce (Comic History poster style)

Make each image in ChatGPT (image generation) or Gemini. Save with exactly the file name given.
Make **sheet-tommy** first, then attach it as the style reference for every other image so all pieces match.

---

## 1. sheet-tommy.png (16:9)
Character design sheet for a paper puppet (cut-out paper doll) that will be animated with code. A British infantry soldier of 1914: khaki wool service tunic with brass buttons, soft khaki peaked cap, khaki puttees wrapped around the lower legs, brown ankle boots, a small rolled scarf. Our own original cartoon design, not a portrait of any real person: oversized round head, simple dot eyes, bold expressive eyebrows, rosy cheeks, tiny body. Drawn as flat-coloured paper cut-out pieces made of felt and card, with slightly rough hand-cut edges, a thin cream paper rim around every piece and a subtle paper texture. Every piece separated and laid out with clear gaps on a pure flat chroma-green background (#00B140): head, torso, left upper arm, left forearm with hand, right upper arm, right forearm with hand, left leg with boot, right leg with boot, cap as its own piece; plus three extra head variants with expressions: singing with eyes closed and mouth open, warm smile, sad with eyes looking down. A small brass split-pin dot marks each joint position on each piece. No text, no labels, no badges or insignia, no cast shadows on the green background, nothing overlapping.

## 2. sheet-fritz.png (16:9) — attach sheet-tommy as style reference
Character design sheet for a paper puppet (cut-out paper doll) that will be animated with code, in exactly the same style as the attached reference sheet. A German infantry soldier of 1914: field-grey wool tunic with plain buttons, a spiked helmet covered with a plain grey cloth cover (no badge, no emblem), black leather boots, a small grey scarf. Our own original cartoon design, not a portrait of any real person: oversized round head, simple dot eyes, bold expressive eyebrows, a small moustache, rosy cheeks, tiny body. Flat-coloured paper cut-out pieces of felt and card with rough hand-cut edges, a thin cream paper rim and subtle paper texture. Every piece separated with clear gaps on a pure flat chroma-green background (#00B140): head, torso, left upper arm, left forearm with hand, right upper arm, right forearm with hand, left leg with boot, right leg with boot, helmet as its own piece; plus three extra head variants: singing with eyes closed and mouth open, warm smile, sad with eyes looking down. A small brass split-pin dot marks each joint. No text, no labels, no symbols or insignia, no cast shadows, nothing overlapping.

## 3. sheet-props.png (16:9) — attach sheet-tommy as style reference
A sheet of paper cut-out props in exactly the same style as the attached reference: a small paper Christmas fir tree with five lit candles clipped on it; three separate lit candles; a gift parcel wrapped in brown paper and string; a round brown laced leather football of 1914; three cream paper music notes; a simple plain wooden cross; a pair of scissors with red handles; a sprig of holly; a short strip of wooden trench parapet with sandbags. Flat-coloured felt and card with rough hand-cut edges, a thin cream paper rim and subtle paper texture. Every prop separated with clear gaps on a pure flat chroma-green background (#00B140). No text, no labels, no cast shadows, nothing overlapping.

## 4. panel-night.png (9:16) — attach sheet-tommy as style reference
A layered paper cut-out diorama background in the same style as the reference, for a vertical comic panel: a First World War trench line at night in winter, seen from the side. In front, a low wooden parapet with sandbags along the bottom quarter; behind it a strip of snowy no man's land with a few stumps and coils of paper barbed wire; far back, a second low parapet; a deep navy night sky made of torn paper layers with paper stars and a pale paper moon. Soft snow made of tiny paper dots. Muted, warm, gentle mood, no blood, no weapons visible. Empty of people. No text.

## 5. panel-dawn.png (9:16) — attach panel-night as reference
The same layered paper diorama as the attached image, at dawn on Christmas morning: the same parapets and no man's land, now with a soft peach and cream paper sky, light paper mist bands drifting across, a thin layer of paper snow on the ground. Warm, hopeful mood. Empty of people. No text.

---

After generation: the part sheets are cut into pieces with the library's `extract.py` (chroma key), the pivots are read from its numbered debug sheet, and the puppets are rigged and animated on the printed map (Natural Earth, drawn in code).
