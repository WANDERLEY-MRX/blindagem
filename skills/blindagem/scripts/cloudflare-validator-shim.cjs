#!/usr/bin/env node
// cloudflare-validator-shim.cjs — compatibilidade de plataforma para os
// validadores originais da Cloudflare (não altera os arquivos originais).
//
// Os validadores exigem O_NOFOLLOW e O_NONBLOCK, flags POSIX que o Node no
// Windows não expõe. Este shim, carregado via `node --require`, substitui
// apenas em win32:
//   - fs.constants.O_NOFOLLOW/O_NONBLOCK por sentinelas;
//   - fs.openSync para remover as sentinelas e recusar symlink via lstat.
// A checagem de arquivo regular e o limite de tamanho continuam sendo feitos
// pelo próprio validador original (fstatSync). Em outras plataformas, o shim
// não faz nada.
const fs = require("fs");

if (process.platform === "win32") {
  const noFollow = fs.constants.O_NOFOLLOW;
  const nonBlock = fs.constants.O_NONBLOCK;
  const precisaShim =
    !Number.isInteger(noFollow) || noFollow === 0 ||
    !Number.isInteger(nonBlock) || nonBlock === 0;

  if (precisaShim) {
    const FAKE_NOFOLLOW = 0x40000000;
    const FAKE_NONBLOCK = 0x20000000;
    const MASCARA = FAKE_NOFOLLOW | FAKE_NONBLOCK;
    const openSyncOriginal = fs.openSync;

    Object.defineProperty(fs.constants, "O_NOFOLLOW", {
      value: FAKE_NOFOLLOW,
      configurable: true,
    });
    Object.defineProperty(fs.constants, "O_NONBLOCK", {
      value: FAKE_NONBLOCK,
      configurable: true,
    });

    fs.openSync = function openSyncCompativel(file, flags, mode) {
      if (typeof flags === "number" && (flags & MASCARA) !== 0) {
        try {
          if (fs.lstatSync(file).isSymbolicLink()) {
            const erro = new Error("input must not be a symlink");
            erro.code = "ELOOP";
            throw erro;
          }
        } catch (erro) {
          if (erro && erro.code !== "ENOENT") throw erro;
        }
        return openSyncOriginal.call(fs, file, flags & ~MASCARA, mode);
      }
      return openSyncOriginal.apply(fs, arguments);
    };
  }
}
