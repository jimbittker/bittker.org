// Everything the site shows comes from this file. See README.md for how to change it.
window.FAMILY = {
  // true shows the "sample family" notice. Set it to false once the real family is in.
  sample: true,

  // Where relatives send photos and corrections. Placeholder until the real address is chosen.
  email: "photos@example.com",

  people: [
    { id: "ada", name: "Ada Sample", born: 1902, died: 1981, partners: ["otto"],
      story: "This is where a person's story goes: where they grew up, what they did, and what the family remembers about them. It can be a sentence or several paragraphs." },
    { id: "otto", name: "Otto Sample", born: 1899, died: 1974, partners: ["ada"],
      story: "Otto is made up too. A real page might say when he arrived, what work he did, or how he and Ada met." },

    { id: "walter", name: "Walter Sample", born: 1926, died: 2004, parents: ["ada", "otto"], partners: ["june"] },
    { id: "june", name: "June Example", born: 1929, died: 2015, parents: ["cora", "felix"], partners: ["walter"],
      story: "June joins two families, so she appears in both trees." },
    { id: "mabel", name: "Mabel Sample", born: 1930, died: 2011, parents: ["ada", "otto"] },
    { id: "cora", name: "Cora Example", born: 1905, died: 1990, partners: ["felix"] },
    { id: "felix", name: "Felix Example", born: 1901, died: 1969, partners: ["cora"] },
    { id: "hugh", name: "Hugh Example", born: 1933, died: 2009, parents: ["cora", "felix"] },

    // Living people have a name only: no dates, and no story without their permission.
    { id: "nora", name: "Nora Sample", living: true, parents: ["walter", "june"], partners: ["leo"] },
    { id: "leo", name: "Leo Placeholder", living: true, partners: ["nora"] },
    { id: "ben", name: "Ben Sample", living: true, parents: ["walter", "june"] },
    { id: "ivy", name: "Ivy Placeholder", living: true, parents: ["nora", "leo"] },
    { id: "max", name: "Max Placeholder", living: true, parents: ["nora", "leo"] },
  ],

  // The first five photos marked "featured" appear at the top of the home page.
  photos: [
    { id: "wedding", src: "photos/sample/wedding.svg", w: 800, h: 600, title: "Ada and Otto's wedding", year: 1924,
      place: "Sampleville", people: ["ada", "otto"], from: "Nora", featured: true,
      caption: "A caption can say who is in the picture, what was happening, and who remembers it." },
    { id: "house", src: "photos/sample/house.svg", w: 800, h: 600, title: "The house on Example Street", year: 1931, about: true,
      place: "Sampleville", people: ["ada", "otto", "walter", "mabel"], from: "Ben" },
    { id: "car", src: "photos/sample/car.svg", w: 800, h: 600, title: "Walter's first car", year: 1948,
      people: ["walter"], from: "Nora", featured: true },
    { id: "lake", src: "photos/sample/lake.svg", w: 800, h: 600, title: "A week at the lake", year: 1956,
      place: "Lake Placeholder", people: ["walter", "june", "mabel"], from: "Ivy", featured: true },
    { id: "snow", src: "photos/sample/snow.svg", w: 600, h: 800, title: "The big snow", year: 1962,
      people: ["june", "nora", "ben"], from: "Ben" },
    { id: "picnic", src: "photos/sample/picnic.svg", w: 800, h: 600, title: "Family picnic", year: 1968,
      people: ["ada", "walter", "june", "nora", "ben"], from: "Nora", featured: true },
    { id: "beach", src: "photos/sample/beach.svg", w: 800, h: 600, title: "Mabel at the beach", year: 1975,
      people: ["mabel"], from: "Max", featured: true },
    { id: "birthday", src: "photos/sample/birthday.svg", w: 600, h: 800, title: "June's eightieth birthday", year: 2009,
      people: ["june", "nora", "leo", "ivy", "max"], from: "Leo" },
  ],
};
