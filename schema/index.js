const graphql = require("graphql");
const _ = require("lodash");
const dataPT = require("../data/pt.json");

const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLInputObjectType,
  GraphQLList,
  GraphQLNonNull,
  GraphQLError,
  GraphQLID,
  GraphQLString,
  GraphQLInt,
} = graphql;

const PTType = new GraphQLObjectType({
  name: "PerguruanTinggi",
  description: "Perguruan Tinggi yang ada di Indonesia",
  fields: () => ({
    kode: {
      type: new GraphQLNonNull(GraphQLID),
      description: "Kode Perguruan Tinggi",
    },
    nama: {
      type: new GraphQLNonNull(GraphQLString),
      description: "Nama Perguruan Tinggi",
    },
    provinsi: {
      type: new GraphQLNonNull(GraphQLString),
      description: "Provinsi dari Perguruan Tinggi",
    },
    kabupatenKota: {
      type: new GraphQLNonNull(GraphQLString),
      description: "Kabupaten atau Kota dari Perguruan Tinggi",
    },
    kecamatan: {
      type: GraphQLString,
      description: "Kecamatan dari Perguruan Tinggi",
    },
    alamat: {
      type: GraphQLString,
      description: "Alamat dari Perguruan Tinggi",
    },
    tautan: {
      type: GraphQLString,
      description: "Tautan/link website resmi Perguruan Tinggi",
    },
    telepon: {
      type: GraphQLString,
      description: "Nomor Telepon resmi Perguruan Tinggi",
    },
    surel: {
      type: GraphQLString,
      description: "Surel/Email resmi Perguruan Tinggi",
    },
    bentuk: {
      type: new GraphQLNonNull(GraphQLString),
      description:
        "Bentuk Perguruan Tinggi (Universitas/Institut/Politeknik/Sekolah Tinggi/Akademi/Akademi Komunitas",
    },
    lembaga: {
      type: new GraphQLNonNull(GraphQLString),
      description: "Lembaga/Instansi yang menaungi Perguruan Tinggi",
    },
    kelompokKoordinator: {
      type: new GraphQLNonNull(GraphQLString),
      description:
        "Kelompok Koordinator Perguruan Tinggi (Swasta/Negeri/Kedinasan/Agama)",
    },
  }),
});

const PaginationInfoType = new GraphQLObjectType({
  name: "PaginationInfo",
  description: "Informasi pagination",
  fields: () => ({
    total: {
      type: new GraphQLNonNull(GraphQLInt),
      description: "Total keseluruhan data",
    },
    halaman: {
      type: new GraphQLNonNull(GraphQLInt),
      description: "Halaman saat ini",
    },
    perHalaman: {
      type: new GraphQLNonNull(GraphQLInt),
      description: "Jumlah data per halaman",
    },
    totalHalaman: {
      type: new GraphQLNonNull(GraphQLInt),
      description: "Total jumlah halaman",
    },
  }),
});

const PTListType = new GraphQLObjectType({
  name: "PTList",
  description: "Kumpulan Perguruan Tinggi dengan pagination",
  fields: () => ({
    data: {
      type: new GraphQLList(PTType),
      description: "Data Perguruan Tinggi",
    },
    pagination: {
      type: PaginationInfoType,
      description: "Informasi pagination",
    },
  }),
});

const SaringPTInputType = new GraphQLInputObjectType({
  name: "SaringPTInput",
  description: "Saring data Perguruan Tinggi berdasarkan aspek tertentu",
  fields: {
    provinsi: {
      type: GraphQLString,
    },
    kabupatenKota: {
      type: GraphQLString,
    },
    kecamatan: {
      type: GraphQLString,
    },
    bentuk: {
      type: GraphQLString,
    },
    lembaga: {
      type: GraphQLString,
    },
    kelompokKoordinator: {
      type: GraphQLString,
    },
  },
});

const RootQueryType = new GraphQLObjectType({
  name: "RootQuery",
  fields: {
    perguruanTinggi: {
      type: PTType,
      description: "Perguruan Tinggi yang ada di Indonesia",
      args: {
        kode: { type: GraphQLID },
        nama: { type: GraphQLString },
      },
      resolve: (parent, args) => {
        return _.find(dataPT, (obj) => {
          if (_.isEmpty(args))
            throw new GraphQLError("1 argument must be provided");
          if (Object.keys(args).length > 1)
            throw new GraphQLError("only 1 argument can be provided");
          const k = Object.keys(args);
          if (args[k] === obj[k]) return true;
          return false;
        });
      },
    },
    semuaPerguruanTinggi: {
      type: PTListType,
      description: "Kumpulan Perguruan Tinggi dengan pagination",
      args: {
        saring: {
          type: SaringPTInputType,
          description: "Saring data berdasarkan aspek tertentu",
        },
        keyword: {
          type: GraphQLString,
          description: "Cari data berdasarkan keyword (nama, alamat, provinsi, dll)",
        },
        halaman: {
          type: GraphQLInt,
          description: "Nomor halaman yang ingin diambil (default: 1)",
        },
        perHalaman: {
          type: GraphQLInt,
          description: "Jumlah data per halaman (default: 10)",
        },
      },
      resolve: (parent, { saring, keyword, halaman = 1, perHalaman = 10 }) => {
        // Filter berdasarkan saring
        const filtered = _(dataPT)
          .filter((obj) => {
            if (_.isEmpty(saring)) return true;
            return _.every(saring, (value, key) => {
              if (obj[key] === value) return true;
            });
          })
          .filter((obj) => {
            if (keyword) {
              let found = false;
              _.forEach(obj, (v, k, c) => {
                if (new RegExp(keyword, "i").test(v)) {
                  found = true;
                  return false; // exit loop
                }
              });
              return found;
            }
            return true;
          })
          .value();

        const total = filtered.length;
        const totalHalaman = Math.ceil(total / perHalaman);
        const start = (halaman - 1) * perHalaman;
        const end = start + perHalaman;

        return {
          data: filtered.slice(start, end),
          pagination: {
            total,
            halaman,
            perHalaman,
            totalHalaman,
          },
        };
      },
    },
  },
});

const PTSchema = new GraphQLSchema({
  query: RootQueryType,
});

module.exports = PTSchema;
