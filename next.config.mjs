export default {
  devIndicators: false,
  serverExternalPackages: ["sharp"],
  webpack(c) {
    c.externals.push({ "node:sqlite": "commonjs node:sqlite" });
    return c;
  },
};
