"use strict";

/* ==========================================================================
   FORMES 3D DE LA BOUTIQUE
   Dessine un objet aux dimensions choisies (en mm) et le transforme en fichier
   .glb, directement dans le navigateur. Aucune bibliothèque, rien à installer.

   Utilisé par js/boutique.js :
     const parties = FORMES.boite({ w, d, h, rond, motif, ouvert });
     const { blob } = FORMES.glb(parties, ["#7f2b3f", "#18181b", ...]);

   - rond : true = ronde (w = diamètre), false = rectangulaire (w x d)
   - motif : "lisse", "losanges" ou "torsade"
   - les parties sortent toujours dans cet ordre : corps, couvercle, anneau, socle
     (c'est l'ordre des colonnes Partie 1 à 4 du Google Sheet)

   Ajouter une forme : écrire une fonction comme boite(), qui renvoie une liste
   de parties, puis l'ajouter au "return" tout en bas et dans FORMES_BOUTIQUE
   (js/boutique.js).
   Si ce fichier a un problème, la boutique montre la photo et reste utilisable.
   ========================================================================== */
const FORMES = (() => {
  // Contour rectangle arrondi (rond si r = w/2 = d/2), n points répartis à distance égale
  function contour(w, d, r, n, e = 0) {
    const a = w / 2 - r,
      b = d / 2 - r,
      q = (Math.PI / 2) * r;
    const segs = [2 * b, q, 2 * a, q, 2 * b, q, 2 * a, q],
      tot = segs.reduce((x, y) => x + y, 0),
      P = [];
    for (let i = 0; i < n; i++) {
      let s = (i / n) * tot,
        k = 0;
      while (k < 7 && s > segs[k]) s -= segs[k++];
      const f = segs[k] ? s / segs[k] : 0,
        c = [
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
        ];
      let x, z, nx, nz;
      if (k % 2) {
        const m = (k - 1) / 2,
          t = (m + f) * (Math.PI / 2);
        nx = Math.cos(t);
        nz = Math.sin(t);
        x = c[m][0] * a + nx * r;
        z = c[m][1] * b + nz * r;
      } else {
        const m = k / 2;
        nx = [1, 0, -1, 0][m];
        nz = [0, 1, 0, -1][m];
        x = m === 0 ? w / 2 : m === 2 ? -w / 2 : a - 2 * a * f;
        z = m === 1 ? d / 2 : m === 3 ? -d / 2 : -b + 2 * b * f;
        if (m === 2) z = b - 2 * b * f;
        if (m === 3) x = -a + 2 * a * f;
      }
      P.push([x, z, nx, nz]);
    }
    P.tour = tot;
    return P;
  }
  // Surface : suite d'anneaux [y, décalage(i)] sur un contour
  function peau(C, anneaux, lisse) {
    const n = C.length,
      pos = [],
      idx = [];
    for (const [y, dec] of anneaux)
      for (let i = 0; i < n; i++) {
        const [x, z, nx, nz] = C[i],
          e = typeof dec === "function" ? dec(i) : dec;
        pos.push((x + nx * e) / 1000, y / 1000, (z + nz * e) / 1000);
      }
    for (let j = 0; j < anneaux.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const a = j * n + i,
          b = j * n + ((i + 1) % n),
          c = a + n,
          d = b + n;
        if ((i + j) % 2) idx.push(a, c, b, b, c, d);
        else idx.push(a, d, b, a, c, d);
      }
    return { pos, idx, lisse };
  }
  function disque(C, y, dec, haut) {
    const n = C.length,
      pos = [0, y / 1000, 0],
      idx = [];
    for (const [x, z, nx, nz] of C)
      pos.push((x + nx * dec) / 1000, y / 1000, (z + nz * dec) / 1000);
    for (let i = 0; i < n; i++) {
      const a = 1 + i,
        b = 1 + ((i + 1) % n);
      haut ? idx.push(0, b, a) : idx.push(0, a, b);
    }
    return { pos, idx, lisse: true };
  }
  // Vague en triangle, entre 0 et 1 : sert à creuser le relief
  const tri = (v) => Math.abs((((v % 1) + 1) % 1) * 2 - 1);
  // Boîte avec couvercle (vissé si ronde, emboîté sinon). hc : hauteur du couvercle, ep : épaisseur du mur
  function boite({ w, d, h, rond, motif, ouvert }) {
    const r = rond ? w / 2 : Math.max(8, Math.min(w, d) * 0.2),
      hc = 18,
      ep = 2,
      col = 10,
      corps = h - hc;
    const C0 = contour(w, d, r, 4),
      pas = 6.5,
      cells = Math.max(12, Math.round(C0.tour / pas)),
      n = cells * 4;
    const C = contour(w, d, r, n),
      lig = Math.max(4, Math.round((corps - 16) / (pas * 1.35))),
      an = [];
    for (let j = 0; j <= lig * 4; j++) {
      const v = j / 4,
        y = 8 + ((corps - 16) * j) / (lig * 4),
        bord = Math.min(1, j / 2, (lig * 4 - j) / 2);
      an.push([
        y,
        motif === "lisse"
          ? 0
          : (i) => {
              const u = i / 4;
              return motif === "torsade"
                ? -1.6 * bord * tri(u + (v * 1.35) / 4)
                : -2 * bord * Math.max(tri(u + v), tri(u - v));
            },
      ]);
    }
    const B = [peau(C, an, motif === "lisse")];
    const S = [
        peau(
          C,
          [
            [0, -1.2],
            [1.2, 0],
            [8, 0],
          ],
          true,
        ),
        disque(C, 0, -1.2, false),
      ],
      A = [
        peau(
          C,
          [
            [corps - 8, 0],
            [corps - 1, 0],
            [corps, -1],
            [corps, -ep],
          ],
          true,
        ),
      ];
    const filet = [];
    for (let j = 0; j <= 24; j++)
      filet.push([
        corps + (col * j) / 24,
        // Filetage seulement sur une forme ronde : un rectangle ne se visse pas,
        // son couvercle s'emboîte sur un col lisse
        rond
          ? (i) => -ep - 0.6 + 0.6 * Math.cos(2 * Math.PI * (j / 8 - i / n))
          : -ep - 0.6,
      ]);
    B.push(
      peau(C, filet, true),
      peau(
        C,
        [
          [corps + col, -ep - 1],
          [corps + col, -ep - 2.6],
          [2.4, -ep - 2.6],
        ],
        true,
      ),
      disque(C, 2.4, -ep - 2.6, true),
    );
    const y0 = corps + 0.4 + (ouvert ? Math.min(46, 22 + h * 0.1) : 0),
      cote = motif === "lisse" ? 0 : (i) => -0.9 * tri(i / 4);
    const T = [
      peau(
        C,
        [
          [y0 + 1, cote],
          [y0 + hc - 3, cote],
        ],
        motif === "lisse",
      ),
      peau(
        C,
        [
          [y0, -1],
          [y0 + 1, 0],
        ],
        true,
      ),
      peau(
        C,
        [
          [y0 + hc - 3, 0],
          [y0 + hc - 1, -0.6],
          [y0 + hc - 0.4, -2],
        ],
        true,
      ),
      disque(C, y0 + hc - 0.4, -2, true),
      peau(
        C,
        [
          [y0 + hc - 3, -ep],
          [y0, -ep],
          [y0, -1],
        ],
        true,
      ),
      disque(C, y0 + hc - 3, -ep, false),
    ];
    return [B, T, A, S];
  }
  // Assemble les parties en un fichier .glb, une matière (couleur) par partie
  function glb(parties, couleurs) {
    const bufs = [],
      views = [],
      acc = [],
      meshes = [],
      nodes = [];
    let off = 0;
    const vue = (arr, target) => {
      const u = new Uint8Array(arr.buffer);
      bufs.push(u);
      views.push({ buffer: 0, byteOffset: off, byteLength: u.length, target });
      off += u.length;
      return views.length - 1;
    };
    let tris = 0;
    parties.forEach((p, m) => {
      const prims = [];
      for (const s of p) {
        const pos = new Float32Array(s.pos),
          at = {},
          mn = [1e9, 1e9, 1e9],
          mx = [-1e9, -1e9, -1e9];
        tris += s.idx.length / 3;
        for (let i = 0; i < pos.length; i++) {
          const k = i % 3;
          if (pos[i] < mn[k]) mn[k] = pos[i];
          if (pos[i] > mx[k]) mx[k] = pos[i];
        }
        acc.push({
          bufferView: vue(pos, 34962),
          componentType: 5126,
          count: pos.length / 3,
          type: "VEC3",
          min: mn,
          max: mx,
        });
        at.POSITION = acc.length - 1;
        if (s.lisse) {
          const N = new Float32Array(pos.length);
          for (let i = 0; i < s.idx.length; i += 3) {
            const [a, b, c] = [
                s.idx[i] * 3,
                s.idx[i + 1] * 3,
                s.idx[i + 2] * 3,
              ],
              ux = pos[b] - pos[a],
              uy = pos[b + 1] - pos[a + 1],
              uz = pos[b + 2] - pos[a + 2],
              vx = pos[c] - pos[a],
              vy = pos[c + 1] - pos[a + 1],
              vz = pos[c + 2] - pos[a + 2];
            const x = uy * vz - uz * vy,
              y = uz * vx - ux * vz,
              z = ux * vy - uy * vx;
            for (const q of [a, b, c]) {
              N[q] += x;
              N[q + 1] += y;
              N[q + 2] += z;
            }
          }
          for (let i = 0; i < N.length; i += 3) {
            const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
            if (l === 1 && !N[i] && !N[i + 1] && !N[i + 2]) N[i + 1] = 1;
            N[i] /= l;
            N[i + 1] /= l;
            N[i + 2] /= l;
          }
          acc.push({
            bufferView: vue(N, 34962),
            componentType: 5126,
            count: N.length / 3,
            type: "VEC3",
          });
          at.NORMAL = acc.length - 1;
        }
        const I = new Uint32Array(s.idx);
        acc.push({
          bufferView: vue(I, 34963),
          componentType: 5125,
          count: I.length,
          type: "SCALAR",
        });
        prims.push({ attributes: at, indices: acc.length - 1, material: m });
      }
      meshes.push({ primitives: prims });
      nodes.push({ mesh: m });
    });
    const lin = (h) =>
      [1, 3, 5].map((i) => {
        const c = parseInt(h.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
    let js = JSON.stringify({
      asset: { version: "2.0" },
      scene: 0,
      scenes: [{ nodes: nodes.map((_, i) => i) }],
      nodes,
      meshes,
      accessors: acc,
      bufferViews: views,
      buffers: [{ byteLength: off }],
      materials: couleurs.map((c, i) => ({
        name: "P" + i,
        doubleSided: true,
        pbrMetallicRoughness: {
          baseColorFactor: [...lin(c), 1],
          metallicFactor: 0,
          roughnessFactor: 0.55,
        },
      })),
    });
    js += " ".repeat((4 - (js.length % 4)) % 4);
    const L = 28 + js.length + off,
      o = new Uint8Array(L),
      v = new DataView(o.buffer);
    [0x46546c67, 2, L, js.length, 0x4e4f534a].forEach((x, i) =>
      v.setUint32(i * 4, x, true),
    );
    for (let i = 0; i < js.length; i++) o[20 + i] = js.charCodeAt(i);
    let p = 20 + js.length;
    v.setUint32(p, off, true);
    v.setUint32(p + 4, 0x004e4942, true);
    p += 8;
    for (const b of bufs) {
      o.set(b, p);
      p += b.length;
    }
    return {
      blob: new Blob([o], { type: "model/gltf-binary" }),
      tris,
      octets: L,
    };
  }
  return { boite, glb };
})();
