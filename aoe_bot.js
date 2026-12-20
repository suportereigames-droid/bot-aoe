// ===== Bot Age of Empires Mobile (AutoX.js) — configurações em pop-up =====
// Ao rodar, abre um pop-up flutuante por cima de qualquer app (inclusive o jogo).
// FECHAR esconde o pop-up numa bolinha "AoE" no canto esquerdo; toque nela para reabrir.
// Tropa 1 = tribos (Batalha Automática). Tropas 2 a 5 = farm, conforme o pop-up.

// ---------------- SÓ UMA CÓPIA RODANDO ----------------
// Se tiver outra versão do bot ainda rodando (de quando você importou um arquivo novo),
// ela é encerrada aqui, para não ter dois bots mexendo no jogo ao mesmo tempo.
try {
  var eu = engines.myEngine();
  engines.all().forEach(function (e) {
    if (e != eu && /aoe_bot/.test(String(e.getSource()))) {
      console.log("Encerrando outra cópia do bot: " + e.getSource());
      e.forceStop();
    }
  });
} catch (e) { console.log("Não consegui verificar outras cópias: " + e); }

// ---------------- CONFIGURAÇÕES SALVAS ----------------
var store = storages.create("aoe_bot_cfg");
var PADRAO = {
  tribos: true, energiaMin: 50, intervalo: 20, intervaloFarm: 20,
  farmar: false, restMin: 3, madeira: 1, pedra: 1, ouro: 1, alimento: 1,   // nº de tropas em cada recurso (total até 4)
  comicios: false, comNivelMin: 8, vigiaSeg: 3, tempoCom: 5, distMax: 100,
  construir: false, intervaloConst: 30, adiarConst: 60, usarItens: false,
  ajudaAlianca: false, explorar: false, mAjudar: true, mBalao: true, mPergam: true, mEspadas: true, mPatrulha: true, energiaMax: 100,
  treinar: false, intervaloTreino: 30, usarItensT: true, treinarMenos: false,
  prints: true, energiaPerfil: true, coletarRecursos: true, teste: false,
  tropa1: "", tropa2: "", tropa3: "", tropa4: "", tropa5: ""   // herói principal de cada tropa (sem padrão: você escolhe)
};
// Rostos dos heróis (como aparecem na coluna da direita do mapa). Para trocar o herói da tropa 1:
// manda o print do herói e o nome, e entra mais um aqui; depois é só escolher no pop-up (Comícios ▾).
var HEROIS = {
  "Guan Yu": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAiABwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwC3+0j4/wDFuneBNR1/wj4TvZrKG4dJ7u2tWaNHVC7qGxhnVAXIyTt5xX56eLPGcWv+J7i6vNSlctK21bhunqo7cHqB0719KeBv2fv26db0228KfGn446jpdjLcTXUNpptpDKYZJc+bGXY4XHPylTjJrc8Q/sEfs0fAXwNY638U/jJ4gtdQu2xounh4riedpGBAWFQp5LZOCOvWutZ5h51XGTVlorfqfm2D8KMwwmBVazc3dycml9xq/sJfBDRviPpOkeJvFOjy22t6NdxXWg6uq4nVQNwiYn70TLxg/wB4EEV+gfivwXb32sG/e48s3FvDMyIxIBaNWOM+5Jr4m8FXXxY/Yc8UeHrj4uaRdr4M8RSlbDU3h3C3UnaoZlJjjY5VhE7BivG4NwPu7Qxc+I/Cmj+I9HRr60v9PE1rc265Vo97heuCDgdCMjoa8TjmgsdkdOpQeqmu/VP/ACDw9p5nw9xdiKOLT5ZQdr+TVvzPzo+FXgb9uM/tH3fgjxDr2rT+FrW5nn1+8vbtrw20CPsDLctEhZndggJHzZye+NTwv+wJ4z03473Ws+IfiA+vpeSFbfWLu7R72wUdEUzK2wD/AGNvavd/2yf2m9Q/Zq0lrDwNqWlSx+Kre2v7LStRBZ9QgaVJtyyhl8sKFC723DPGOc18zfDb9uy/m8fW3hz43Wsmn6hrM/2Wx1RBELWc7iUyY1VVkGSpI4IA7jJ5Zwqyk5Qif0dRWFjTjCq20tn/AJn6X+G/2d/DPjf/AIJz6t8ETqUF3axeK9PfTJL+fcZbgXkO4O758zdluG47AdMeS+FvHUPw48M2XgL4WeCraw07RRNYS2smlrKVnhnkif5stkfIMc4xjGBgVxn7T/7QHiX4K/sneFPAmh640F9q/wARdPuUeOcjCxMZmyBywOzoPSvPPGX7afxK174t+NbG31PSvCVto/iFdPs9OtyqefGlnbEXTblyWlLs57DO3nbmu2nSq4rBKNr69f68z5zF1ctwWYznUgpX202Ry0VlZ+J/HHwSfxJaRagYf2ZJp4jfRiUpKspCuN+cMBwCOQK8d/a2d9Q/Zm0u9v3M81t4otxbzTHc0Q3nhSeV/CiitY/EdtL/AJFUiH9vbWtZls/gnHJq1yy+aH2tOxG7yfvdevJ596zv25FWH9oK9kiAVpdNs3lZeC7eSo3H1OABn2FFFejg/wCGz5HMviR//9k=",
  "Joana D'Arc": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAiABwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD4l/a0+Keu/E3xheeMtb1EXVyCscrp0L98Y4xxjjsBXl+ixz6rZwfbb5lJc/Lnpxn8O1OguW1y0eyE7XF7fzoLa2iB91AJxwOn1r1r4CfBLwjey3+gfFzxK2mSaoFgsJDZyDyHB4fLKAeSO/5VjXrwoK7OvC4OriJ2jsc74V8MXjBBLen7PMHDN3CjkH9K+4P2f/2tfiL8K/hDovgTwJ8ULu1sbC3KGBlRwr7iTtz0GMceuT3ry+9/YHsvh7DZ678R/jjpukaGqTJNdPE5eXKnZ5aLuLHJ6dwK8b8Z/D74meAPEE+leB5r7XdGnY3GmaobGSDz4SSoOxuV5Q1xxx8amsJHpVMtq0VacThP2UbHwl4j+N1noXiviCeIxRMrFTknBIPY46fWv0G8Cf8ABOn4C+CA/jy61W8uFwGga5uXMgIJP3t3JPc98Cvzl1T4YfF/4AfEK11Lxp8PdZ0lrSbzo7qS0YRqgON2/BUjj16V+i3w1/aJ0DUvg7FqGqWFxrcL2Y82KzlVGBI5PzMNuPXOa87H1pTSqUZXi9ND3MhVF03RnH3k7r5n0V42/YL+F37T/wAFdFGvX11bXNnepFbILhhHcIYdx3AEZPynk9QTXi37XvhD9mz9iXxb4a+DUeoSI8vhCHUp45Lh5AjzXV0CE3E7E+ThBwAa9W/4J/fFDwr4isJ/Cen/AA/8TWRhvEuJNc1PxVFfW+n24R871EzMi43fNg4zgmvkH9uv4G/F/wDbq/ag8TfHdbzTdG0Q3C6T4U07Vd5nXTbNRAkrBMhfOkSacL1Hnc1xYerCjH99NRR2ZxCdCappe+/yOw/bX1XVE+GviGxTUrgQvpUoaETNtI2twRnFeG/8E45priS/sZ5meBJRshdiUXnsDwKKK87KP+RP8zih/wAjNeh+mWmWtroP7LXii90O2jspp7zT4p5bRBG0iM/KsVwSD3B4NeA62iDUHUIMADAx7UUV5ec/8uvRnqR/3ir6r8j/2Q==",
  "Júlio César": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAAiABwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDxL4T/AAg+IX7XGkXfjtbmxOk+EW+wWejxzMkkO4b3lVGzvLscs5YsSOeABRY/s5fEu21mys5tRttOXS5MHYGCqnO4bf4iQf4vWvovw/bfECw/ZH8OJ8LfDU1rNeapcz65c2pijmD7ECvI6KRjduBABzgcc8eYfBi+/aC1/wAd2nhHx3FDLYai8kkk8URM8YVWyCR+Bzivma1arTlJ0pJJdD7HA4WlXio1Ytvv/meteG/gtoet+GY/D+qrLsjiW2SWZcs5U5RjjrgnH04r5h8UaZ4l8LeINQ8P2E1/aLp9zLbNFM00ygo5UGJhkCMqFIHbkdq9ksvDv7Ser/EZLfV/EAstB0y9CxW1vO0LMiuAGDoMMxHODxnjvXbfFz4N3eseP9UvB4yl0TcyN5H2cOZCyhzIeRgkvyPbPepwU1GTdaV09fQ0x+FlO0aELNfiewfCzQZfBHwEb4eeDPFC6w2h3ssP2hIWj+1pORKqOrf8tFVwDg4+U4rwXxf8ZfFPw+8UQy+EvC1hfXMsf2S9nllw9pF5g87Yg6uwXAz2z617P8MfGGmeHPDniq31YhbTbbaoZB1jeJ9hc45xhk57Yr5A+Kei6Gdb1HxPZX+nTy65eSXlrcS3JmiwzEhfLBIUrnB45riwjWKjGu9dPxOrD13SUqUtE3ufYngPxYupSvrvi5tOspDGt4kEW4cAdRu5JxjI9axviFN8OfG3ii413XbPXDctHFEPsl2I02KgA4x1PXv1r5f034p2Oi2OmadDPp93rCSJDNJDAAZI2/5ZKi9eQOe1dfqvxu8G2V4YNd8Q28N+EXz44YmdUbAGMqCMjHTNTXo1qUL0It3ZrKc8XVtT1t1PZPAQEmp6lDIA0cmjXyup5DDyjwR3Ffmv8UWa18a6xBbMYolk4RDtUfgKKKrIf4T+Zx4jZ+v6C/CuR/J1K83t9ojt5SkufnU+zdRWLfXNws3y3EgzknDnk5NFFfU4Q7Mt/gT/AMR//9k=",
  "Henrique V": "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",
  "Josephine": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAiABwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD9Gf2XLf4f+C73Wdc1W4EmvWWm+Zb3Mx3G0hfKBxnpubgEdApxXyh+3T4z8XaLbzP4u+MkkFjezPPa+G9HiU3MyN0edyMb2xnJ3EA4BUYLedeKP2ude8V/tC+LfB3hHVFj0i2uW05RFbIDdLbnau9wvmOgwzbQeSTjHNee6z4r1f4h+I9S8XeJtLtr21tmkle6cSeZOy4ABAk2BScDAXjOBX59hcKsLhYU5xvbW/mz6+MZ1ajqRla/5C/svfEDxD4t13Uvh54n8QXOl20dnJdaLrgkc3FpeJ80WZCcFCwCkYOc9q/R3/gnHruj/ET9mi11Xx94+u5dTtdXurWcSwxyCPaVbarOd23588gck18e/Aj4Ix6t4R+3a5cXVq9/KJLmKzHlmRvRmHIQdFUEDA719X/C39lfRIPCcaeHfEN7DCZCZVitNw8wqpOSTknGBn2qJU37TnUbp9D16mCjWw/K5Watqfnj8G/Di6CLnTtQ8BXTX8+v6k17rqygCKOUq6LKCCSCS4B6DB55rW+M2h+NPCXhldB+F2gR3l1eCGZrYvsCxqWIkYhCTk9B364r6J/aH/Z0u9Lmbxa3iK60m3W0uE8RWNnpjyTJ5CKxbj5WV16ZI5PGTnHm/hPxRY+P9TvPGmhxyJbR7bVI58bwycNuxxkcDjj09a9KovYpJq6Zng508WotKzjo2V/2N9Q/aB8W63b+HvGbyJPessNtEr5iMjKDgEorcE7T1GRxW5D+01/wVZ8NarqvhvwL4QtNP0qw1WaC0jv1iSSQLj5yDbuevHLfw10XgP4jReA/ij4f1dbzT5DFfRgW8upxQBW3DJffzjufT8K++rb41fDe3EkvinW9KgnuJnliK3KFZIyxCsCPvDgjPfbQnSqVLRjd9ux2Y+c8JSjKfwvrpq/nofBH/BU93T4saZGjkLcWzm4UHiUhRjd/exk4zXj3wZd4PFepWkDFIjEjmJDhS2E5x0zyefeiiliv4FP+uh52VfFP0RU+KPhnw3N4/wBIu5vD9i8st1F5krWiFn+YdTjJr1n4neIdf0fxrdaXpGuXlrawRwrBbW1y6Rxr5SHCqpAA57UUVvlP++S9P8j3ON/+Sfwvqf/Z",
  "Lü Bu": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAAiABwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD1vw/4XsLG1VFjSOFfnEbHJJ7s7fxN7mvg/wDbL8f3fxA8f2HhvTUItfDUD7IR/wAtpZHO9/wCKo/H1r9BkkjcmNsEONpX1B618Ba54Baw+POvHWo2XTtH0q8vY7hgzhV3qIg+M7RulAyeMc1+d8LqEsROrL4oq6PqM1uqcKUdIt2Z4vpl7pY0+a3k86G8MLMRKpAfnBHPt3rf07S7+e1W4s/BWr3cMp3JNHZTSq49QyqQfwr9GfhT8Mfh54v8IaZea54V8PaubFlaKSWKORQcZDKejA/j0r6KsdX0zQrG307ztPtFSMFIfkQIp6AD0r6qnm6qaKBzzyNQ3noeHC9MSF8De3AOOleVfEXwTqusXeueI9NkiMd94Ym0u4RX2S+Ys6TKy45OUSRcjkEL2Nd/JMV3Y5AzzXgPxH+PqeCfihY6Pets0zS5oV1KMDLvbzRkSOPXAfj/AHT618Vw7Cbxq5Ozv6HqZk1HDu/crfAL4eXvhz41+G/Co8U3l/oeu2lxeT2kF26Qxnyn24UHgg9zzXrOq/sWarrWpXOpL41udQilkJiluJ/NkVOyMWOeORivC/DHifUvhv8AF+3u9J1QfZJJTHHqSW0cqNaMCVMTyMqjcrg9cdM9K+zNO8daVdafbXFtpepzo8YPnS3EAklPdm2OVyfavpKvNSndnXQlGtRTgtDiQT5kAzw0gz7/AC18FftRSSH44+I0LsVTTbUKM8Abe1FFeZwz/vD/AML/AEPPzj/d4+p6/wDsoQQal4r8PxajDHdIlgwVZ1DhQJTgAHpX2L46s7S18QSQWtrDDGsaYSNAqj8BRRXqY74zTAf7uj//2Q=="
};
function heroiDaTropa(t) { var n = CFG["tropa" + t]; return n && HEROIS[n] ? n : ""; }
function tropaDoHeroi(n) { for (var t = 1; t <= 5; t++) if (CFG["tropa" + t] == n) return t; return 0; }
// Tropas de farm sem herói escolhido (a coluna da direita não tem como saber quem é quem)
function farmSemHeroi() { var d = divisaoTropas(), f = []; for (var t in d) if (!heroiDaTropa(t)) f.push(t); return f; }
function lerCfg() {
  var c = {};
  for (var k in PADRAO) c[k] = store.get(k, PADRAO[k]);
  return c;
}
var CFG = lerCfg();
// Treino: quantidade MÁXIMA (não diminui) e usa itens de recurso se tiver. Ajusta uma vez quem já tinha a versão antiga.
// Novos tempos padrão (dez/2026): construção e treino 30 min, farm 20 min. Ajusta uma vez.
if (!store.get("migTempos1", false)) {
  CFG.intervaloConst = 30; CFG.intervaloTreino = 30; CFG.intervaloFarm = 20;
  store.put("intervaloConst", 30); store.put("intervaloTreino", 30); store.put("intervaloFarm", 20); store.put("migTempos1", true);
}
if (!store.get("migTreino1", false)) {
  CFG.treinarMenos = false; CFG.usarItensT = true;
  store.put("treinarMenos", false); store.put("usarItensT", true); store.put("migTreino1", true);
}
var RECURSOS = ["madeira", "pedra", "ouro", "alimento"];
var TROPAS_FARM = 4;   // 5 tropas no total: 1 para tribos, 4 para farmar
RECURSOS.forEach(function (r) { CFG[r] = Number(CFG[r]) || 0; });   // (versões antigas salvavam true/false)
// Nunca deixa o farm com 0 tropas (ligado e sem farmar sem ninguém perceber): volta para 1 em cada recurso
if (RECURSOS.reduce(function (t, r) { return t + CFG[r]; }, 0) == 0) {
  RECURSOS.forEach(function (r) { CFG[r] = 1; store.put(r, 1); });
}
function totalFarm() { var t = 0; RECURSOS.forEach(function (r) { t += CFG[r]; }); return t; }


// ---------------- POP-UP DE CONFIGURAÇÕES ----------------
var painel = floaty.rawWindow(
  <frame>
    <card id="cartao" w="420" cardCornerRadius="14dp" cardBackgroundColor="#F7FFFFFF" cardElevation="10dp">
      <scroll>
      <vertical padding="14 10">
        <text text="Bot AoE Mobile" textSize="18sp" textStyle="bold" textColor="#222222"/>
        <text text="Liga/desliga na chave. Toque em ▾ para ver as configurações." textSize="11sp" textColor="#888888"/>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="comicios" text="Comícios (tropa 1)" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="comiciosSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="comiciosCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <text text="Vigia em tempo real. Estandarte Preto sempre tem prioridade; tribos só com o nível mínimo. Ignora reforço a jogador. Não gasta energia." textSize="11sp" textColor="#777777"/>
          <horizontal gravity="center_vertical">
            <text text="Nível mínimo da tribo" textSize="13sp" layout_weight="1"/>
            <button id="nMenos" text="−" w="44" h="40"/>
            <text id="nVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="nMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Distância máxima de quem chamou" textSize="13sp" layout_weight="1"/>
            <button id="dMenos" text="−" w="44" h="40"/>
            <text id="dVal" w="64" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="dMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Vigiar o berrante a cada" textSize="13sp" layout_weight="1"/>
            <button id="cMenos" text="−" w="44" h="40"/>
            <text id="cVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="cMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Tropa 1 fica no comício (tribos esperam)" textSize="13sp" layout_weight="1"/>
            <button id="tMenos" text="−" w="44" h="40"/>
            <text id="tVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="tMais" text="+" w="44" h="40"/>
          </horizontal>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="tribos" text="Caçada de tribos automática" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="tribosSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="tribosCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <horizontal gravity="center_vertical">
            <text text="Energia mínima" textSize="13sp" layout_weight="1"/>
            <button id="eMenos" text="−" w="44" h="40"/>
            <text id="eVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="eMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Conferir a cada" textSize="13sp" layout_weight="1"/>
            <button id="iMenos" text="−" w="44" h="40"/>
            <text id="iVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="iMais" text="+" w="44" h="40"/>
          </horizontal>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="farmar" text="Farmar recursos (tropas 2 a 5)" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="farmarSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="farmarCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <horizontal gravity="center_vertical">
            <text text="Conferir farm a cada" textSize="13sp" layout_weight="1"/>
            <button id="fMenos" text="−" w="44" h="40"/>
            <text id="fVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="fMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Só coletar onde restam pelo menos" textSize="13sp" layout_weight="1"/>
            <button id="rmMenos" text="−" w="44" h="40"/>
            <text id="rmVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="rmMais" text="+" w="44" h="40"/>
          </horizontal>
          <text id="tropasLivres" textSize="12sp" textColor="#777777"/>
          <horizontal gravity="center_vertical">
            <text text="Madeira" textSize="13sp" layout_weight="1"/>
            <button id="madeiraM" text="−" w="40" h="38"/><text id="madeiraV" w="30" gravity="center" textStyle="bold"/><button id="madeiraP" text="+" w="40" h="38"/>
            <text text="  Pedra" textSize="13sp" layout_weight="1"/>
            <button id="pedraM" text="−" w="40" h="38"/><text id="pedraV" w="30" gravity="center" textStyle="bold"/><button id="pedraP" text="+" w="40" h="38"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Ouro" textSize="13sp" layout_weight="1"/>
            <button id="ouroM" text="−" w="40" h="38"/><text id="ouroV" w="30" gravity="center" textStyle="bold"/><button id="ouroP" text="+" w="40" h="38"/>
            <text text="  Alimento" textSize="13sp" layout_weight="1"/>
            <button id="alimentoM" text="−" w="40" h="38"/><text id="alimentoV" w="30" gravity="center" textStyle="bold"/><button id="alimentoP" text="+" w="40" h="38"/>
          </horizontal>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="construir" text="Construção automática" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="construirSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="construirCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <text text="Com construtor livre (martelo 0/3, 1/3 ou 2/3; só 3/3 não): Ir → Aprimorar → Assistência da aliança." textSize="11sp" textColor="#777777"/>
          <horizontal gravity="center_vertical">
            <text text="Conferir construção a cada" textSize="13sp" layout_weight="1"/>
            <button id="kMenos" text="−" w="44" h="40"/>
            <text id="kVal" w="64" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="kMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Sem recursos: tentar de novo em" textSize="13sp" layout_weight="1"/>
            <button id="aMenos" text="−" w="44" h="40"/>
            <text id="aVal" w="64" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="aMais" text="+" w="44" h="40"/>
          </horizontal>
          <Switch id="usarItens" text="Usar itens de recurso (Uso rápido) se der para completar" textSize="13sp"/>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="treinar" text="Treinamento automático" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="treinarSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="treinarCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <text text="Com fila de treino livre (3/4, 2/4...): Resgatar → Ir → Treinar (quantidade que o jogo sugerir)." textSize="11sp" textColor="#777777"/>
          <horizontal gravity="center_vertical">
            <text text="Conferir treino a cada" textSize="13sp" layout_weight="1"/>
            <button id="rMenos" text="−" w="44" h="40"/>
            <text id="rVal" w="64" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="rMais" text="+" w="44" h="40"/>
          </horizontal>
          <Switch id="treinarMenos" text="Sem recurso para tudo: treinar menos (desligado = espera juntar para o máximo)" textSize="13sp"/>
          <Switch id="usarItensT" text="Usar itens de recurso (Uso rápido) se der para completar" textSize="13sp"/>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="ajudaAlianca" text="Ajuda da aliança (a cada 10 min)" textSize="15sp" textStyle="bold" layout_weight="1"/>
        </horizontal>
        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="energiaPerfil" text="Resgatar energia do perfil" textSize="15sp" textStyle="bold" layout_weight="1"/>
        </horizontal>
        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="coletarRecursos" text="Coletar recursos da cidade (1x/dia)" textSize="15sp" textStyle="bold" layout_weight="1"/>
        </horizontal>
        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="explorar" text="Exploração: missões" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="explorarSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="explorarCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <text text="Confere ao ligar o bot. Cada missão gasta 5 de energia: faz só as que a energia permite. Sem missões, guarda o horário de atualização e só volta quando ele chegar." textSize="11sp" textColor="#777777"/>
          <Switch id="mAjudar" text="Mãozinha azul → AJUDAR" textSize="13sp"/>
          <Switch id="mBalao" text="Balãozinho azul → Pular → ACALMAR" textSize="13sp"/>
          <Switch id="mPergam" text="Pergaminho verde → ATRIBUIR" textSize="13sp"/>
          <Switch id="mEspadas" text="Espadas amarelas -> ATACAR (tropa 1)" textSize="13sp"/>
          <Switch id="mPatrulha" text="Bolinha roxa -> IR/EXPLORAR (patrulha)" textSize="13sp"/>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <text text="Configurar tropas (heróis)" textSize="15sp" textStyle="bold" textColor="#444444" layout_weight="1"/>
          <button id="tropasSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="tropasCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <text text="Herói principal de cada tropa. O bot reconhece o rosto na coluna da direita para saber qual tropa está livre. Toque para escolher na lista. Herói novo: mande o rosto e o nome para cadastrar." textSize="11sp" textColor="#777777"/>
          <horizontal gravity="center_vertical"><text text="Tropa 1 (comícios/tribos)" textSize="13sp" layout_weight="1"/><button id="hT1" w="170" h="40" textSize="12sp"/></horizontal>
          <horizontal gravity="center_vertical"><text text="Tropa 2" textSize="13sp" layout_weight="1"/><button id="hT2" w="170" h="40" textSize="12sp"/></horizontal>
          <horizontal gravity="center_vertical"><text text="Tropa 3" textSize="13sp" layout_weight="1"/><button id="hT3" w="170" h="40" textSize="12sp"/></horizontal>
          <horizontal gravity="center_vertical"><text text="Tropa 4" textSize="13sp" layout_weight="1"/><button id="hT4" w="170" h="40" textSize="12sp"/></horizontal>
          <horizontal gravity="center_vertical"><text text="Tropa 5" textSize="13sp" layout_weight="1"/><button id="hT5" w="170" h="40" textSize="12sp"/></horizontal>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <text text="Opções gerais" textSize="15sp" textStyle="bold" textColor="#444444" layout_weight="1"/>
          <button id="geraisSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="geraisCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <Switch id="prints" text="Salvar print dos erros (Download/aoe_bot)" textSize="13sp"/>
          <Switch id="teste" text="Modo teste (1 conferência)" textSize="13sp"/>
        </vertical>

        <horizontal marginTop="8">
          <button id="iniciar" text="INICIAR" layout_weight="1" h="48" style="Widget.AppCompat.Button.Colored"/>
          <button id="sair" text="FECHAR" w="96" h="48"/>
        </horizontal>
        <text id="status" text="Parado" textSize="12sp" textColor="#555555"/>
        <text text="FECHAR só esconde o pop-up. Para encerrar tudo, segure a bolinha AoE." textSize="11sp" textColor="#999999"/>
      </vertical>
      </scroll>
    </card>
  </frame>
);

var bolha = floaty.rawWindow(
  <frame>
    <button id="b" text="AoE ▶" w="58" h="58" textSize="12sp" textStyle="bold" textColor="#FFFFFF" bg="#CC2E7D32" visibility="gone"/>
    <button id="bR" text="AoE ■" w="58" h="58" textSize="12sp" textStyle="bold" textColor="#FFFFFF" bg="#CCC62828"/>
  </frame>
);

var FORA = -4000;
function telaAtual() {
  var m = context.getResources().getDisplayMetrics();
  return { w: m.widthPixels, h: m.heightPixels };
}
function esconder(w) {
  w.setTouchable(false); w.setSize(1, 1); w.setPosition(0, 0);
}
// A bolinha pode ser arrastada: guarda onde você deixou (precisa do app atualizado; no antigo fica na esquerda)
function guardarPosBolha() {
  try { if (bolha.getX && bolha.getWidth() > 5) { store.put("bolhaX", bolha.getX()); store.put("bolhaY", bolha.getY()); } } catch (e) {}
}
function exibir(w) { w.setSize(-2, -2); w.setTouchable(true); }
function mostrarPainel() {
  ui.run(function () {
    esconder(bolha);
    painel.cartao.setVisibility(4);   // invisível até ir para o meio (não aparece no canto)
    exibir(painel);
  });
  // centraliza depois que o pop-up terminar de se desenhar, e só então mostra
  setTimeout(function () {
    ui.run(function () {
      var t = telaAtual();
      painel.setPosition(Math.max(0, Math.round((t.w - painel.getWidth()) / 2)), Math.max(0, Math.round((t.h - painel.getHeight()) / 2)));
    });
    setTimeout(function () { ui.run(function () { painel.cartao.setVisibility(0); }); }, 60);
  }, 200);
  try { atualizarBolha(); } catch (e) {}   // garante que o botão mostre PARAR quando estiver rodando
}
// A bolinha fica na borda esquerda, no meio da altura: longe da lupa, do mapa e do perfil.
function posicionarBolha() {
  ui.run(function () {
    var t = telaAtual();
    exibir(bolha);
    // Fixa na esquerda, no meio da altura: em cima não pode (tampa a setinha de voltar do jogo)
    bolha.setPosition(0, Math.round(t.h * 0.5));
  });
}
function minimizar() {
  // O pop-up encolhe para 1 pixel e deixa de receber toques, para não
  // atrapalhar os toques do bot no jogo.
  ui.run(function () { esconder(painel); });
  posicionarBolha();
}
function atualizarBolha() {
  if (fechado) return;
  ui.run(function () {
    try { if (app.marcarRodando) app.marcarRodando(rodando); } catch (e) {}
    // Verde = ligado, vermelho = parado
    bolha.b.setVisibility(rodando ? 0 : 8);
    bolha.bR.setVisibility(rodando ? 8 : 0);
    painel.iniciar.setText(rodando ? "PARAR" : "INICIAR");
  });
}

function mostrarCfg() {
  ui.run(function () {
    painel.tribos.setChecked(CFG.tribos);
    painel.eVal.setText(CFG.energiaMin + "%");
    painel.iVal.setText(CFG.intervalo + " min");
    painel.fVal.setText(CFG.intervaloFarm + " min");
    painel.rmVal.setText(CFG.restMin ? CFG.restMin + " Mi" : "tanto faz");
    painel.comicios.setChecked(CFG.comicios);
    painel.nVal.setText("Nv." + CFG.comNivelMin + "+");
    painel.cVal.setText(CFG.vigiaSeg + " s");
    painel.dVal.setText(CFG.distMax + " km");
    painel.tVal.setText(CFG.tempoCom + " min");
    for (var tq = 1; tq <= 5; tq++) painel["hT" + tq].setText((CFG["tropa" + tq] || "— escolher —") + "  ▾");
    painel.farmar.setChecked(CFG.farmar);
    painel.farmar.setText("Farmar recursos (" + totalFarm() + (totalFarm() == 1 ? " tropa)" : " tropas)"));
    RECURSOS.forEach(function (r) { painel[r + "V"].setText(String(CFG[r])); });
    painel.tropasLivres.setText("Tropas para farmar: " + totalFarm() + " de " + TROPAS_FARM + " (1 tropa fica para as tribos)");
    painel.prints.setChecked(CFG.prints);
    painel.construir.setChecked(CFG.construir);
    painel.usarItens.setChecked(CFG.usarItens);
    painel.treinar.setChecked(CFG.treinar);
    painel.explorar.setChecked(CFG.explorar);
    painel.ajudaAlianca.setChecked(CFG.ajudaAlianca);
    painel.energiaPerfil.setChecked(!!CFG.energiaPerfil);
    painel.coletarRecursos.setChecked(!!CFG.coletarRecursos);
    painel.mAjudar.setChecked(CFG.mAjudar);
    painel.mBalao.setChecked(CFG.mBalao);
    painel.mPergam.setChecked(CFG.mPergam);
    painel.mEspadas.setChecked(CFG.mEspadas);
    painel.mPatrulha.setChecked(CFG.mPatrulha);
    painel.usarItensT.setChecked(CFG.usarItensT);
    painel.treinarMenos.setChecked(CFG.treinarMenos);
    painel.rVal.setText(CFG.intervaloTreino + " min");
    painel.kVal.setText(CFG.intervaloConst + " min");
    painel.aVal.setText(CFG.adiarConst + " min");
    painel.teste.setChecked(CFG.teste);
  });
}
function lerTela() {
  CFG.tribos = painel.tribos.isChecked();
  CFG.farmar = painel.farmar.isChecked();
  CFG.comicios = painel.comicios.isChecked();
  CFG.construir = painel.construir.isChecked();
  CFG.usarItens = painel.usarItens.isChecked();
  CFG.treinar = painel.treinar.isChecked();
  CFG.explorar = painel.explorar.isChecked();
  CFG.ajudaAlianca = painel.ajudaAlianca.isChecked();
  CFG.energiaPerfil = painel.energiaPerfil.isChecked();
  CFG.coletarRecursos = painel.coletarRecursos.isChecked();
  CFG.mAjudar = painel.mAjudar.isChecked();
  CFG.mBalao = painel.mBalao.isChecked();
  CFG.mPergam = painel.mPergam.isChecked();
  CFG.mEspadas = painel.mEspadas.isChecked();
  CFG.mPatrulha = painel.mPatrulha.isChecked();
  CFG.usarItensT = painel.usarItensT.isChecked();
  CFG.treinarMenos = painel.treinarMenos.isChecked();
  CFG.prints = painel.prints.isChecked();
  CFG.teste = painel.teste.isChecked();
  for (var k in CFG) store.put(k, CFG[k]);
}
function ajusta(campo, passo, min, max) {
  CFG[campo] = Math.max(min, Math.min(max, CFG[campo] + passo));
  store.put(campo, CFG[campo]);
  mostrarCfg();
}

// Lista para escolher o herói de uma tropa (abre por cima do pop-up)
function escXml(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
var janelaHerois = null;
function escolherHeroi(tq) {
  try { if (janelaHerois) janelaHerois.close(); } catch (e) {}
  var nomes = Object.keys(HEROIS).sort();
  var xml = '<frame><card id="hxCard" visibility="invisible" w="300" cardCornerRadius="14dp" cardBackgroundColor="#FAFFFFFF" cardElevation="14dp">' +
    '<vertical padding="12 10"><text text="Herói da tropa ' + tq + '" textSize="16sp" textStyle="bold" textColor="#222222"/>' +
    '<text text="Toque no herói. Se ele estiver em outra tropa, sai de lá." textSize="11sp" textColor="#888888"/>' +
    '<scroll><vertical>';
  nomes.forEach(function (n, i) {
    var em = tropaDoHeroi(n), rot = n + (em == tq ? "  ✓" : em ? "  (tropa " + em + ")" : "");
    xml += '<button id="hx' + i + '" text="' + escXml(rot) + '" w="*" h="44" textSize="14sp"/>';
  });
  xml += '<button id="hxNada" text="— nenhum —" w="*" h="44" textSize="13sp"/>' +
    '</vertical></scroll><button id="hxCancel" text="Cancelar" w="*" h="44"/></vertical></card></frame>';
  var w = floaty.rawWindow(xml);
  janelaHerois = w;
  exibir(w);
  function escolhe(n) {
    var em = n ? tropaDoHeroi(n) : 0;
    if (em && em != tq) { CFG["tropa" + em] = ""; store.put("tropa" + em, ""); toast(n + " saiu da tropa " + em); }
    CFG["tropa" + tq] = n; store.put("tropa" + tq, n); imgsHerois = {};
    w.close(); janelaHerois = null; mostrarCfg();
  }
  nomes.forEach(function (n, i) { w["hx" + i].click(function () { escolhe(n); }); });
  w.hxNada.click(function () { escolhe(""); });
  w.hxCancel.click(function () { w.close(); janelaHerois = null; });
  setTimeout(function () {
    ui.run(function () {
      var t = telaAtual();
      w.setPosition(Math.max(0, Math.round((t.w - w.getWidth()) / 2)), Math.max(0, Math.round((t.h - w.getHeight()) / 2)));
    });
    setTimeout(function () { ui.run(function () { w.hxCard.setVisibility(0); }); }, 60);
  }, 150);
}

var rodando = false, botThread = null;

// Menu sanfona: só uma seção aberta por vez
var SECOES = ["comicios", "tribos", "farmar", "construir", "treinar", "explorar", "tropas", "gerais"];
var secaoAberta = null;
function abrirSecao(nome) {
  secaoAberta = (secaoAberta == nome) ? null : nome;
  ui.run(function () {
    SECOES.forEach(function (n) {
      var aberta = (n == secaoAberta);
      painel[n + "Cfg"].setVisibility(aberta ? 0 : 8);    // 0 = visível, 8 = escondido
      painel[n + "Seta"].setText(aberta ? "▴" : "▾");
    });
  });
  // recentraliza, porque o tamanho do pop-up mudou
  setTimeout(function () {
    ui.run(function () {
      var t = telaAtual();
      painel.setPosition(Math.max(0, Math.round((t.w - painel.getWidth()) / 2)), Math.max(0, Math.round((t.h - painel.getHeight()) / 2)));
    });
  }, 150);
}
var fechado = false;
function status(m) {
  if (fechado) return;
  ui.run(function () { try { painel.status.setText(m); } catch (e) {} });
}

ui.run(function () {
  painel.eMenos.click(function () { ajusta("energiaMin", -5, 5, 100); });
  painel.eMais.click(function () { ajusta("energiaMin", 5, 5, 100); });
  painel.iMenos.click(function () { ajusta("intervalo", -5, 5, 240); });
  painel.iMais.click(function () { ajusta("intervalo", 5, 5, 240); });
  painel.rmMenos.click(function () { ajusta("restMin", -1, 0, 10); });
  painel.rmMais.click(function () { ajusta("restMin", 1, 0, 10); });
  painel.fMenos.click(function () { ajusta("intervaloFarm", -5, 5, 240); });
  painel.fMais.click(function () { ajusta("intervaloFarm", 5, 5, 240); });
  painel.nMenos.click(function () { ajusta("comNivelMin", -1, 1, 30); });
  painel.nMais.click(function () { ajusta("comNivelMin", 1, 1, 30); });
  painel.rMenos.click(function () { ajusta("intervaloTreino", -5, 5, 240); });
  painel.rMais.click(function () { ajusta("intervaloTreino", 5, 5, 240); });
  painel.kMenos.click(function () { ajusta("intervaloConst", -5, 5, 240); });
  painel.kMais.click(function () { ajusta("intervaloConst", 5, 5, 240); });
  painel.aMenos.click(function () { ajusta("adiarConst", -15, 15, 600); });
  painel.aMais.click(function () { ajusta("adiarConst", 15, 15, 600); });
  painel.dMenos.click(function () { ajusta("distMax", -10, 10, 500); });
  painel.dMais.click(function () { ajusta("distMax", 10, 10, 500); });
  painel.cMenos.click(function () { ajusta("vigiaSeg", -1, 1, 60); });
  painel.cMais.click(function () { ajusta("vigiaSeg", 1, 1, 60); });
  painel.tMenos.click(function () { ajusta("tempoCom", -1, 1, 30); });
  // Tropas: toca e abre a lista de heróis para escolher
  [1, 2, 3, 4, 5].forEach(function (tq) { painel["hT" + tq].click(function () { escolherHeroi(tq); }); });
  painel.tMais.click(function () { ajusta("tempoCom", 1, 1, 30); });
  RECURSOS.forEach(function (r) {
    painel[r + "M"].click(function () {
      if (CFG[r] > 0 && totalFarm() <= 1) { toast("Precisa de pelo menos 1 tropa. Para não farmar, desligue a chave."); return; }
      ajusta(r, -1, 0, 4);
    });
    painel[r + "P"].click(function () {
      if (totalFarm() >= TROPAS_FARM) { toast("Já usou as " + TROPAS_FARM + " tropas de farm"); return; }
      if (!heroiDaTropa(totalFarm() + 2)) { toast("Escolha primeiro o herói da tropa " + (totalFarm() + 2) + " em Configurar tropas"); return; }
      ajusta(r, 1, 0, 4);
    });
  });
  bolha.b.click(function () { mostrarPainel(); });
  bolha.bR.click(function () { mostrarPainel(); });
  SECOES.forEach(function (n) { painel[n + "Seta"].click(function () { abrirSecao(n); }); });
  // FECHAR só fecha o pop-up (vira a bolinha). O bot continua rodando.
  painel.sair.click(function () { lerTela(); minimizar(); });
  // Segurar a bolinha encerra o script inteiro (para o bot e some com a bolinha)
  var encerrar = function () {
    rodando = false;
    fechado = true;
    toast("Bot encerrado");
    try { device.cancelKeepingAwake(); } catch (e) {}
    floaty.closeAll();
    exit();
    return true;
  };
  // Segurar a bolinha só abre o pop-up (antes encerrava o bot inteiro sem querer)
  bolha.b.longClick(function () { mostrarPainel(); return true; });
  bolha.bR.longClick(function () { mostrarPainel(); return true; });
  painel.iniciar.click(function () {
    if (rodando) {
      rodando = false;
      status("Parado");
      atualizarBolha();   // fica vermelho na hora
      return;
    }
    tentarIniciar();
  });
  esconder(bolha);
});
// Liga o bot (o mesmo que tocar em INICIAR)
function tentarIniciar() {
    lerTela();
    if (botThread && botThread.isAlive()) { toast("Espere: o bot ainda está terminando de parar"); return; }
    if (!CFG.tribos && !CFG.farmar && !CFG.comicios && !CFG.construir && !CFG.treinar && !CFG.explorar && !CFG.ajudaAlianca && !CFG.energiaPerfil && !CFG.coletarRecursos) { toast("Marque pelo menos uma função"); return; }
    if (CFG.farmar && farmSemHeroi().length) { toast("Farm: escolha os heróis das tropas " + farmSemHeroi().join(", ") + " em Configurar tropas"); if (secaoAberta != "tropas") abrirSecao("tropas"); return; }
    if ((CFG.comicios || CFG.tribos) && !heroiDaTropa(1)) { toast("Escolha o herói da tropa 1 em Configurar tropas"); if (secaoAberta != "tropas") abrirSecao("tropas"); return; }
    rodando = true;
    atualizarBolha();
    minimizar();
    botThread = threads.start(bot);
}
mostrarCfg();
// Depois de atualizar com o bot rodando, o app reinicia o script e ele já volta a rodar sozinho
var AUTO = false;
try { AUTO = app.autoIniciar ? app.autoIniciar() : false; } catch (e) {}
if (AUTO) setTimeout(function () { ui.run(function () { log("Bot atualizado: voltando a rodar sozinho"); tentarIniciar(); }); }, 800);
else setTimeout(mostrarPainel, 300);
setInterval(function () {}, 1000);   // mantém o script vivo enquanto o pop-up estiver aberto

// ---------------- MOTOR DO BOT ----------------
var CONFIANCA = 0.8;
var MAX_FALHAS = 3;
var PASTA = "/sdcard/Download/aoe_bot/";

var T = {
  ourorica: images.fromBase64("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"),
  resgusar: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAAnAHYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD2S3IUkKFI6Yz+tathBuALIRznnvWVbxquAuDkjd65rf06Py4wCcZ9ema/ALH6lPQ1rdN8YDpnjoRwK+H/AAinwL8F/tQfGSz+JNr4XsNCihtzZwajbxmFXOGkEKEH5jnOFGea+50BWPgEgDnjmvkPwD8Pdb8X/Hv4qXXxA+EviG18JfES0Wztbq+s0CxeWB8z/MTGTtypHRgOle7kzjThX520uXo7PdbedjyMZeUocqu7/obP7GOka/oWm+O9ckttQ0zwJqWrvd+F7bUNyFLMF2Mqq3KxlPL9M7c11V3+1npa+Fj8SYfh3rD/AA4j1UaW3iP7REGLb9hnW2++Yd3G7OfasX9mzwz8WPDmkeJP2efiZ4S8Qto1ut9ZeH/FARWtfsrowCs5bcBggpgH7xXjArg/hP8ABR/Bvg+9+E3xb/Z08Z+K9SsryUWV3p2pv/Y+oQs2Y2cmdY4cHknYTjnGeK7q2Gw1evWqYi0tVZJrWNvi3Wve+3Y541qkIQhTut7379j6E1/482Wj/EqL4T+CvB58T+IX0Ya60R1OGyiNswBSOJ5M+bIwIYKo6d/SfxD+1F4d8KfCjw38RNR8Ha3b6h4rvU03TdAmVI7xrtnKFHLYVACud3oV45ryf47/AAytPGPjCaw8W/BDxObPTdBsofCfiLwgm+7tbpIzutZW3gMisVCsyjAB55rhvi5pPxJ0P9lHwBpvxpttS1TxbbeLbd4Z7edZtVsbfcxQJyRLPsXbg7gMrn7ua56WWYGrGiktZNX11ejfR7bX2at1uE8TWXO30R9EaB+0b4h1P4zf8KQ1r4UXGla4tsmoTTjWIJoEtG/5aoQAZMEgFQMjn0qr43/ag1jwtp3i3xBa/CbWL3w34H1Q6Xq2ptewwSO4K73ghOTIi715yOv1rzL4AfFH4Var8e01HxZB8RT8RvEWnf2Zp954p0mGzg+zxLuMMKQ8KSFOWI5OeRmuU+IXhP8AaC+I2hfE3w743+GnjHWvEN5fS/8ACO3MV8ItCs9NQ5HlRrIBJMQuACrElhkjBq1lmF+s8lWCirRvdtXu7Nxu9V+XYTxFRw5ou7u/+Bc9A/bC+NPjHSvh14B1/wCGkmrQaX4o1SxmOqWs8cRuIZELraFSd6s4wcjC8EE17N4i+MviPwxofhya7+Euttr3inVf7Hs9HF5bl4pNpYPPMrGNE2qTkZx9a8A+K3ww+Lniz9lL4ZaPafDTUI/EPgbUdNkvdHSWOS4lgto2jaVNrYJb5TtzuAJyOK7v48eJPjd4p0XwLqvgXwN43sfDlzqzf8JXptisVvrZtFKbVTbISisN/IYN0ztrFYXD1KdGhFRspTTd7adL2fXp+aKdSpGUpu+y6fedr4D+NsXjzxP4x8D3/gvUdE8Z+BgjX+lm5juRcwuuY3hlG1Wydo5x94V5pF+3ToFxp+vz2/wi8YXEvhfU47DU4kWLNorP5ZlmYEqg8z5AuSScnoM1n/s++CviN8P/ANo/x14+1P4LeIdJ8JeJdKT7KZL1Lqe1EYEiJIXkZ5Zn2EFQxwzAE4Bwz9lLSfHXgr4h/EdPFvwh8T6FZ+Ndek1rTru9tk8lIN0rLFMwY7Wwwx1GcjNa1MFgMO6tSMVJKMWkpdX8S3/zJhWrVHGF7avofU7+WYo5iURWUYDEDHGcfWiotb0q21y0W0uZpIlEglBTg5AIx9PmorwaUKMo3lKx2TlVT91HC2doFQSEEFug7/8A6q2YlXYmGyVHQiqNlG0abnwAOAvcjtWlbkk5VQPwrJI7ZyZoQStj7wwO+KmjMO8mPDN6EY5qpFleXHBNSxcMCO5yTRIy3Ny0SR1Vi3y9QMYxV5kLR+VGI95yMnH5VTsGkkiOzkA5INWGUhgSACMYIPT/ABqJPQye5b+yJ9mJm/d7CeAAMfX2ryH40/B62+K8/hjxDpHjNvDet+ENSGq6VqSxJPbiTAVhJGxCuCAO4PX1q5+1Vo9pr37N/jmSYymSy0ma8gMMzxtHNEpZTlSDx1x0PcV8cfGmLQpP2B/g3r8t5jWlltLO1lS5ZXaMtKZ0IDYYDaucg4IHSvXynASq+zr0p8snPl2va6f6aM4a1fk5oTV1a/4n1tB8KLi08aab8UPi748t/EOs6HBLa6S4s4tPsrEyjEjom5i0jAAbmY4HQCvWYow1nFeC4jMWMkqQVx9elfKH7R3hDxz4h+LnhfxR4E0nQPiM3h/wus2ofD/UZvme2ldl+2xIfkZm+4DywMY4OawNK8ffAXUv2MGtLpPGGi6Iviv+zX0QTLLfnUDOJ/7PjkO1fJIyuWxhM55FaVcpqYqFOrKbbdlZJe6m30urd9rO+41i1TvFK3X1+Z9pWN5a3eRp95b3Ww4YwyK4Dehx0qcyQwSSfabiFWUZKkqCozjLZ6V8Y/DN5vB/7etn4Zs/B+neCLXWPBry3ug6dqKzxb1BaJ5Qiqiy4AyFzxzk5Nc14b+A/hz4nfte/G74V6jrOrWXh+PS0nigtdQmyJpFjaNyS2WWN5GfYTtzjIwKX9h04SftKloqCnsno3Z9ehLxjdrLrY++XVhGFBVlYemR65zWQ8/nSGJgrFMleOp71F4e8PweCPBGieDLTUJbsaLYQafFcS/fmWKMJ5jY7nGfqanhiYwIVhAY55NeE4x53GOq7nbTk1G8ik926sPNA244GOlFNmsmdyBIuMkjNFUotGuh5zD4j0dG2yX/AARx+6fJ/StSHxLoCoGfUR/36f8A+JoorrowUlqKpVdywfFnhlM/8TMDHbyZP/iaavjPwurAHU8f9sZP/iaKK3eHiyPaM17Pxp4Shg/5DGGI7QS//E1Zi8eeFGhMf9r4bOf9RLz/AOO0UVnLDQM+d3I5/Fngi90+60jVbuO60+/jeC5tpbeRkkjcEMpG3kEE15pB+zL+x9Fo8ukDwfHLYTyLI0E097IIsOHxFuJ8tSwG4Ljd0OaKKKNSrhrxpTa9HYyqqM2nJG/q/wAIP2ddc1PTNTjtb7S7zRtOXR7K60m/vrKWOyUkiAtGQWT5jwc1NqHwf/Zr1P4cw/CSbwvZjwxBcfbktUW4V1us/wCv80fOZTkguTkg4ooo+s19F7SWm2pk4xXQpaP8B/2X/DniHS/FVn4YibWNFw1pf3E15PP5gORI7uSXcEAAtnAAHTin6F8DP2bfDnjZviVo1pqdr4mM5urjURqmoNJMxOSsgLEOpOPlYFeBxxRRVfW8S73qS1Vt3t2FyQ091Hos3jLws7m4kvwMD5QIpPlH/fNMXxv4YaNAupYwP+eEn/xNFFc0KUWzpb0SKc3inw4ApGpAg9cwydf++aKKK6fYRK5j/9k="),
  pIr: images.fromBase64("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"),
  pExpl: images.fromBase64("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"),
  pPatr: images.fromBase64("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"),
  confrec: images.fromBase64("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"),
  resgtudo: images.fromBase64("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"),
  xflag: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAgACEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDz/wDZR/Zk0/8AanvdcuLTxqumRaVZSCz097hRc3V1tJj+Xr5ecZP1rzHU9a8TfD7W7zwZ4stZrPUtOnMNzbzghlYd+eoxzmuC1fxLrPhKHSfE/hjWLnTr2K8bybyyuGjlQ7CQQy4I6V9I+Cfil8Of2/8A4fL8Kfizc2ukfFHS4CdB8TlQP7YAH+rlbj5vUd85HOa/LMRSr4ao6s/epPtvD/Ndz76ahKp7OOkunn/keH658SZ1XyxPnPBB6c13Xin/AIJx+Lx+y9bftQNeNZXE7yXF/o87KhW0JGyZVODnqSo7EVm/AbW/hp+yr8XNevP2nvh5d6h4h0K2J8PaWUD209xnAYk9QQQQ3IxnviuT+LX7QvxD+O/iu58VfEPxBM8UsubXTFnYW1on8KRpnaMDviurD4jMqOISwMnGOjct+byS/U83FYXA4mj/ALXFS6WfTzPP/wDhX9v/ANB5v+/dFbH9taZ/z+2//fYor6f+2M+7v/wH/gHgf2Jw32X/AIER+Ocj4e6dLBHvd75Nm0ZJzGRgetd94a+Dngr4K/CWf4wfHe9u7bXtQt8eENGsJzHPHLjKysQeCDg89uKxfhV4t8D+AvC9v8SPH0A1Ke0ZG0HR+vmThceY/wDdUHI59Olee/FH4keLvi74tn8Z+Mb0STSnEMCDEdunZEHYCssBgKuYpUlG1OL96XV9eVfqbcQ5pDK8Q5qd5yilGPRf3n+h794e+KXhL9unwLD8L/ijcW+lfEbSrY/2H4kZ9v8AaIH/ACzfsWwBkd+vWvmnxv4Z8XfDzxPd+D/HFlNbX1pKVkSU/K47Mp7g+orLlubuwuo9QsLl4biCQPDNGxDIw6EEdK9p8W/tJfCn4t/AAp8XtE/tLx5p5Npp88SeW0i4+WZmXHAHUdyK9KOEqZDiV9XhzUZu3KtXFvqv7vfzPBjiaee4VrET5asV8Wykl09eh4r9uH/PVf0orE/f/wB0f5/Givp+eJ8/9VXc/9k="),
  _comprar_nao_usado: images.fromBase64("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"),
  aba_alimento: images.fromBase64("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"),
  aba_madeira: images.fromBase64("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"),
  aba_pedra: images.fromBase64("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"),
  aba_ouro: images.fromBase64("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"),
  xjan: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAgACEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD4j/4Ja/8ABPL4D/tqfD/x1J4o+L9h/wAJyml3MPg7wdHMVuVuBHxeSICDJErArhN3JywU5r5O+Jvwz8c/Bfxzqfw1+JegT6ZrGj3DRahazRNhAGKhg/KuhI4ZCcjnNYem6jqWlapBq2i3c1vc2txHNBd27YaKRDlT+Br9C/hD8evhH/wVb+DVp+y7+1Dd2uk/F7Q7UjwN41GFbU3VdoguHPJlbGApOH5x84JPlYyWZ5RipYhvnoS0dt4+a/UqjDB4+gqdNclRbN9fI/P/AE3TNT1i/g0XRrWaa8u5RBbW8UYld5GbAChQSfqelfZ/7VH/AASlj/Zv/Yj8I/tCeIfiLYaX4yuLVpvEXhHVdTiinkSSTMZt1YnzHjU7GQAbiCRWN+zd8ZrH/glH4v8AHel/F79nt9R+KUMPkeEdcunBs4oyChlQYwVJ+ZSv3uCa+Y/ib8UviD8ZfHmofEb4neJZ9U1zVbkz3dxcMT82SRjJO3bkgAcKOBxWkq2PzXFwnhny0Y68z+0/Ly/Uh0sLgaMo4hc02tl9n1Mf9x/z5/8AkG4/+Koqv5dl/cb/AL6or3rYn+ZHj/7P/KyTRdA1rxbrVv4d8OaXNeXt5OkMMEMO8yMTgcdsetfXHib4R/An9hv9n24tPipZr4h+MHii2RtJ0+0uRG2gEYYS7h91h07FsV5z+zj8Yfhz+yp4RuPiVbWMGufETVEYaDatEJItHgxgzSbsgs3XHY15B4+8c+K/if4tvfHPj7VZ9T1PUpS91LO5YsSSRnJPAzwO3avHr0cZmWJ9lJ8tBb+fZHvU5YXB4VT/AOXj/DzPsb4e/G74bf8ABSv4Y2vwF/aP1W10z4laNbMPCPjGRQj6qQuFhlY8+acZ2k4bOTzXyH8V/hV49+BvjW7+H3xC0eS3vrJyEBjIiuEyQHibow7/AErAtJ73TryLUtMupIJ4JxJHcxuQ0Tqc5yOevOa+mviv+294H+Mn7Kmn+EfiP4Ki1/4hxl7T+2b4fLDEpws3mHLNIQMnnqaz+rYnKsTBYePPSlo1/K/8gVShjqLdaX7xde/kfM/9ln/n5k/8BkoqtjTv+gon/gEP8KK9/wBpH+Rnleyq/wAyP//Z"),
  backd: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAcACQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDxD4HXHxA+I/jyD4LfDyCQSCaVLhbqEYjs2kJkmmYthWVATknnoMmvX/Hnxk8DfD2wvv2ffg9dzLpETMvjHxPG4W41mRkwVidf+WAPYMvtVPwBbN4B/ZLbxVo2l7tZ8bX39meLr+Jtkthb7AEj3D5lLFRyP71P/Z1+EXg74hfGLRbb4lajBp0Ulqk8Wi3yhluLiP8A5ZLnHyn+6eTX5jmFaNf29etJulR932fVyW/y7H3lCapOnCLu6uz0PM5vhzqXgrwBZ+M9Q8H3FhbXD/ZtInvtbZ59Qg/56rEWBJ/2yMe9d5P8bvDPxX8AXfgb4oaLqd9caDHEnhvxxZRxfbon/jtJiTmdB/f5+temfErwx8L/ABv8TtUj8RftOWMN9EPIj0ltAZxYQ/8APKIeZhR7Lk1yF78G/gZY2Nlay/tSaXFaWTGMp/wjLIbiQdc4l6/WuGlmWCxFFTxEJK23LCWn3fqdGIozoVr+6/8At44rQPitrGj6VFpLaFJutwUYq3U596K6O8+EX7OF3Is1t+1bp33MO66FLh25+b5JCOaK9WOZYaUU1SZyypvm3OH8AfHrT/hN491DwkNPvrvwjf2qQ+IrTUbos6xKm+K4Hy/JIq8nvWd8Vz4j+C/iJtctdaa90fV3F/4Z8W6dJgSoPuLvG4RyL3HBPpXnngbwwviPxTf+E9b17Urm31MTJfTSXX72VVXaMtj0rqv2S5M/Ey4/ZV15BrPgjWrvbPpOrky+Qf70LAgxN7irxVOlhq7qpXbWt+vdvzfU+dw1Wr9Shd6P4X1RH4+/amtvijYQ+Obf4cSyeMdK/wCQ1qMMqxWOoRZ8rzJYeCr7fm+U11vgrSvEXxU+Hv8Awntjbadp2h6ZaPJdaleZiSWQ9AAqsWk+gNZfwp/Z2+HT/tLXvwflGovo8cu1g2oP5ssXmf6pm7p+Gfeus+MXiC81LxuPhXbww2Hhzw7J5Ol6Np8flQRj+8w53t7kmpwmJpVv3eCj7NedmdyxWJpU+fEvmflb9UczpSyT2YmvI0jdiTsLA4H/AHzRXCeM/G/ifRNXFhpOqNBCsCkRqoIB59QTRX08cvlKKd193/BPDlmclK2p/9k="),
  voltac: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAbABsDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDxv4FfA3xJJrtnoegaDda74v1RhGkFnBmTaeydlRejMeSBX2J4t/4JY/F3wh8CLfxPb21xrvjm51K2STQNIYeVYWzq7MSTxIc4H4V4/wDsx/tL+M/2VviE/jjwrpVlf213si1i0u4FJnhHQJL96NwP7v3u9fdPxC/4Kg/C/S/2fbX4zfDLSbfV9RGpQ2t94Y1K+NpPab/MLF8I+MNkAqOcc1+C5RDJM0pVKmNlr26L07s/BsonkXEEK+PzmvetJaxv8K/u+Z+fvxL/AGf/AI2/CTT0vfit8Idc0a0dSn2i5tQ0GD/CWj5H48V4lqn7OHhjUNQmvtN1OWzhmculvHllXPJ247E5IHYHHav17/ZT/br+HX7Zd3qPwh8bfDuPSdWFk0smk3sq3dtfW6jDhSFXLDPQgAY6DpX50/tT/Di4+A/7Qviv4TeGdVlg03R9UKafBJKQ0cDqsqK3P3grgH3zWONyl5fh4V8vq89Of4ESwGM4boRx3D2JvTraON9rdTk9P1Cw1Cyi1DTZ0khlTdFPG+QVIz+ddN4F+EnxC+IpivPCvhQ/ZsBZdR1OeO0tYE/vGaUqAOSccjmvA/2cdUv1n1vQxct9ktUSS2tyAViZuu30+nSvV10zT2bLWUXPzn5B9485r57GYWGXYv2c/ei+iPk8/wAkocOcQzy+fvqOqa0+8+sf2fNb/Zx/YYurv4q+LvinZePfHkmmTQaZ4c8GN9pt7GNhhw9wPkZt33uowOMivmj4q+L7740fEXWPin42eA6nrd61xcC3m/doOiIv+yqBVHsKykjQwxylBukLlyB1KDCn8BXzL478deMT4x1Hb4lvFAumCrHOVUAcAADgV7GAdbO6f1fDv2dOnsvM+hySjW4nofV6MvZU6Wy6t9T/2Q=="),
  tentar: images.fromBase64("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"),
  num1: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAPAAoDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD87vhP+yn8AfiZ+wP8W/2kYPiv4rPxA+GcGjXM/hb/AIR63h0lYb7WodPU/a/PeW4YxyGTaIoQjADc9fO/lyjjJ/P/AOvX6M/s4/sCftK+FP2Df2q/Clv4Ihvz4n8N+CpPDN3b6taqmpRL4itbjzAJJVMQ8n58SBD2xnivzz1TTbrR9TuNI1KAx3NrO8NxHuB2urFWGQcHBB5HFc1OrCpTjODumk0+6fU0nTnRm4SWqdn6o//Z"),
  chev: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAASABoDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD8nJ7gQoSTjFeq/s+fsPftP/tSeB9e+Ifwd8FNc6boUJcy3AKi8kHJhh/vPjn8a5b4E6H8Gdc+Ken2vx+8T3+l+FId82pyaZaedNMEUsIUGRtLkBd3bNe2fF7/AIKkfGqXxRoehfsqRv8ADjwJ4RmX/hHvD2mED7QF433eOJSwGSpyvPevVnKXLZI82nCFryPmm3mvba9m0jWLKW1vLOZorq1nQq8Tg4KkHkdKstLhiNg6177+1j8Zf2dv2tPh5bfHWDw7J4P+MFpPFBr+nafaA2GvxnhrkEY8uQdSCOfWvA/IYcMRnvThLmWpFSCg/d2INqlyCo6ntSxAeYeB0/rRRWr2HL+EWgiCTAUD5ewqw/3j9aKKxh1I+xE//9k="),
  barra: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAANADYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD0Kf8A4I/ajewrDd/tneNTgAfJoemKB64/cdPxqzpP/BI/X9CniudH/bb8c28sWDHPDoulq6/RhBmvkvV/2wf22tLvYLe2/a58VGKTSLW7AfT9NLBpIwxXd9l5HPXGa9i/Z2+Jn7VXxf0rTNR1z9sXxzbteqSy21rpWF+YjvZe1eTWxmU0aPNUgreh58PYSrKMEub0Pd9J/wCCa+tQJcx+I/2kr7xGbuIxzNrvhGwZmU9QWtxEzZ75NX9H/wCCdbaFZDS9I+KOn29qsjOtvF4YkCgt94gfbMDOBnjtWEPht+0Glu8r/txfEUlB2s9IGf8AySoX4c/tBeaFH7cHxFxs3f8AHppH/wAhVxQzXh+D5oJr0TX5H0MsFm1WPLOSa87M09Q/4JveLbi7N34d/a317w6GGGi8P+FNNhB/4FJG7/8Aj1WtJ/4J7/FzQoGttK/b28awo/zOF8MaN8x9Sfs2T+NVdP8AhB8erzT5bx/25PiQDH0C2mj4/wDSGq1l8Lv2gLmUq37cfxHHy/8APppHr/15Vos64ek7uF/WN/zuZrAZpHadvmbrfsHfHOZxK3/BQTxwSFxz4b0gfyt6KzLf4UfHiWYwy/tvfEc4XPFrpA7/APXjRQ834bf/AC7/APJR/VM2X2/xP//Z"),
  volta1: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAASABIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6Q/4Jz/sVfAf4keDE+MHjjxVp3iO/jVlj8PQ/6nSHwQDOjYLyDqMjYO27rUfjT/gk54c1Lwve6r8Avj3BruoWaMw0y6WFklI5EfmRMdjHoMgj6V8nfC74jfEf4Y+Lo9d+FeuX9nqksbRGKxQyfaYzwY3iwRIpz0IODyMHmvdv2KNB1f8AZf8AHv8Aw0B8avFcHg7QrfTp0bRLy5A1HW2dPljSzU+ZgNhtzKMEDHcj8Dy3F5Pj8NRwtXCaK/NO7SW3vX/NN+h/P2UY/IM1wdDBVsv0V+epzNct7XnzPr3TeltN7HzXfTXmkXs2k6i1zb3FrK0M9uxYGJ1O1lI9iCPwore+I/xEk8cfEPXvGtp4fhgi1jWrq+jgf70ayzNIFOO4DYor5WccPGbUazt8z5ieYV6c3GGNqcq0XvS26dTlo5JEgt7hJGEgQYcHnkc81LGAyecwy5HLnqfxoorCf8B+p41T+DL1f5nWadp2nvp8DvYwljCpJMQyTgUUUV78PgR+xYb/AHaHovyP/9k="),
  lupa: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAAfAB8DASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDxSScOAqg7M55OSx9T71qeFvC3iXxrrEWh+FtGuNRvZSMRwrwg/vMx4Ue5IrDEqlc5xX0R8FLzVdI/Zj+JuveEPMTX1vEhlmtx+/jtNiZK45xy3P1qZe4kkJe89Tl9U/Zf+M2m2FxqFz4Ytbr7IheWKz1CGeZQOv7tWJP0FeUPaOrPbXsEsTIxBjYFJI2HUc8g+ore+GfiTxbY+PtDu/CuoX39qTX8SosTszzbmG4EDqCM5r0T9rmLSrL46aqmmJEsk1pbT3ixngXLJ8+fQ9K1pzlzckjOcVbmR414Q8M+IPHfiCz8L+FdPlvtQvXCxxoOFHdmPZR3NfT194/8IfsceHv+ED8LQWfinxpqmyXX5JWJto1I5i49uMfieuK+XPBfxC8YfDTVn17wTrUmnXNzA9uZVRWJjbqCGB5965671G41C6mv725kuLm5cyyzSMWZ3JySSepzRKnKbXYn2nL6n1B/w1z4H0SN9V+HXwH0bQ/EkiEf2i8iyCMnqVUKDn8a+etf8S6r4i1m98Q61ePdahqEzT3EzHl3J5rn1uMDFDTxRQvcXMjLGpAJAycmrjRUXoKU29z/2Q=="),
  mapa: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAA4ADgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDL8W/s4fAfWtEj1fwD8SrbSZ71WaxW9vVME23rjftYD/ayfxre/Z1+Nvibw74kg+CPxPvYbmTb5WjagLlZklxwsRkBIZSPunOcgCtvx3Gnwa8NC98K+A7HxbeXYb7dd6rcRq52gEbUPLL1wiYAx0ryjwr45+Evi/xFbN8X9Gl8IX0Uq3FvBHYC0shJ/C/mRqJM+m8496+LjOpmeCnDEXq09eVuzmn3SWp7E4QwWJi6VoS67pP16HcfHT9mg+JfiFL4l8Oaexg1a1ka6RJRElveKMiRhgllYcbVwc9+ak8BfDXwVqWhWOseCv2exfPcxAtd+ItURYhKOH2ou9mAYEdF+lfQVhrOn6nZR3Omahb3tnIu6OWKVXVh7MCQfzrxi58Xax8PvGVz8MtFNvCurXUmqabcSsQojkBaSJf4SwkGADj72e1eXhs1x+Jo/VXJ3gtLtrRb3t2O2tgMLSqe3W0u1nr5XOwsvC3j23tFWPXfCPg63ACFNF0kO6+3mSt/7LVPWfD3gbVjcaB4o+LOs6vdz7Ymgu9WMMOWxgGOLbGM54B5NZHhTR9X8S69qlh491SMmGGEx29o5Tch6sZEAHXghSeprobDQvAsN14j8N3Fpax2vlQSz2cu0RlGDES5b5ixbcM8n5RiuOpVlTm056rX3Uvz1ZtCjGcU+XTzZup8N7SygWPw3448S6QsQG1IdRM8Q46eVLvX8OKK8s0nxl4j8M+JZonuGuUt1SXyDudZ7TJVgATy6KUIIAyN2S3OConSxcH7kk0+6X+RrGWGkveVn6mj8UL/AM7UdGnvtOkv7C11GJp4mYbWH3VO0DcxBbIXodvtXU+I9F8GeIrCS38VaXp9zahdrfaIASvpz1H4c15doOp2CXs3i3xVfzTiK8ext2nO4WgzhGK9dzevPHTFdnrN2ljYNf6JoL6peuC0cKSLEGOCQ25s4/L8qupCVN06dNtNdVpqxw5Z80pJNPocpH8E18OyPrnwa8d6j4e3tg2wf7TYyN6NG+cVxvij4weI/DfxH8NwfETwMsur6czwRXWkxlotQt5lw2xXPDhlXgHHJ6V23gTx2dbtZbZI9T0zUYGIubW6tN8aTlsEGUAB89eOgrodXOieItOddcgNtNbEN5syKDDIOQ6N6ZHb8a7oYqdKq442PPo1faWvmtzmeHjOClh3y7Py08jat/ElhrCtcXWj6jpIiEYt55kEbyb1DEIEJJx0II6isgLo+hX954r1vVBDbSP50cFxEGubh1TBwMb34xtQdMZrE1HV08LaVH4jv4bhCrANLbxqy4YYUCI92O3pzlvSoT4m1S/njvb2PRtOvGhRU84vczwc5ZtgGAT0xxggcmuSOHtdw0i9NzolU2UtWjD8Valb+NPFLa7pmnTXSQW8lrbxxJKomRGBfzBjdlnAUbOgQ+tFdh4Ls9EtNPgls5nnmLO+85jYuWO5imTgk5orWWYrDfuox0WhMcL7T357s4fx7prxwy3mkQvAT5UUxTc6tFu+YsM8gZJ6ZHGKk0rx1fQ2aaZpdtqetiIlWv5oljURAYG3JBkOemQM+vesK/i8Y3plfUraSS4cMlu8F75dvbEnAKoMMx6E7s11egW76Tp8NndTRyyrHiRxEFXd3ICgda6KnJCioztImMZSqNxVhB48tItGu9P0G/hW+trYnff4hWJznDsD97BySB6VXuPEt7Jo40e88XaTPeTRqLi8iKKYBj5iI+RzuXGeeaTWfCmja9HLHc2ZIuF2NsPzbe+CPun6c1jnwdLpRNzZ+IpraYHfEJwpT6MCPmBxzmlTjh2rrR37fqVNVk/L+ug6C8k0T7N/wllrJfWsEn2exvxdtJGrj7uc8qxxjPr3q48/hrwk809748m0iG/ZpvKlWMO5bqRIULnk9c5rmrtvC1rdQ6l4l8U6Zf6nNeAIgu18mHd2EQYqoVehI49a7LVIdH13Q5bVhBqMSQExyQssjg7eGDLkg/jWk7Jxvez3sjOEeZPa62KPw68fafrfinWNB0Qwf2bY2tvJaSMvzzFi++T15wvXtz3orjvBPwptGsYdW1pLqzvpJmnt0tpWiktkPRSy/MxOMnJIyaKxxtDCzq3py/A1w06saa9pH8SW+8XarL/Z4bV/Ct8izecbmK+EC4UHG5Mt1JHQ9qg1L4oW+n8XnxJ8LWJHO2ztWu5APTJYj9KKK96hgaNWai1+X+R5tXFVIJyX6nM6n8aPACgvc+MvFWqyd47WNbeI/QKEIrm7j47eCo2ZrX4cS6iwPyvqN+Xz9Rg0UV9LQyLCJa3fz/yPCrZriL2Vvu/zMm4/aG19riE2XhDw9BaQSeYsBt2Y5xj72R2PpWrY/HjwlMd+q/D6SwuXPz3OlXhiP1wACfzooraWTYOa5eW1uzZjDM8THVyv8jq7P4u+CdTtvsMPxK16whlU7or+FdxPYecqlwvrhufaiiivDxOWUaE+WN/w/wAj1qGOqVY3lb8f8z//2Q=="),
  bca:  images.fromBase64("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"),
  ba:   images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCABDATYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDsNxDZx171PCm0kkkZpq4VgCBUoI3f7OK/Mkj7VsnjB+8OaehbJCjpUcQYHAA49KsQq2ckDHemyCzCTjJwCasKmRleaiiBIGOMVZjJGBjmkZtjdu1hnvTWYBumT3qdwNp47VBsUAFSSaBLUY2WJJxxTk4GD+dK2OaaPypFE0ec5XtUkseeo5xTbZijNkdq8/8Ajr4o8VeDfDieINDOnPaxusVxFcxMzkscAqQRx7VdGi601CO7Mpz5FzM7gQlwvUqTzg1bghdiNwzGDzn+VeL6/wCOviR4Z8C6b4zuYPDuoaXdrE88EUUkcsQkGRyWP0z+lexeD9Ug1/w3pmtwRNFBe26XCxseV3LnFOtg50Yqb1V7adxRxCk7Gg0TMdxwoPAGKshG2g4wuMewry34kfFpPCvxO8P+HDFCbK5IGozMD+53nagB6DH3j7GvSb+8NtplxODvWOJpFwM5wCfxqJ4adNRbXxbEqopNrsW3AzkfeFMyGO/C14DrPxA+Kej/AAvh8c6gugQxXEiLFZtayebtYkBid2B649637LxR8TIk8HapejRbrR9engjn+y2sgltxIN3OWI6Z5rqeXVEr3XVb9UZqvG9rHsKFFG4jOPSpJeApIAB9Oaw/EuqW+g+HNQ1y55js4GkI7sR0A9ycD8a474IfEGTx94Sku75IodUs52huoowQBkkowB7Y4+oNckaE5UnVS0Rq5R51Hqz0dpYpOORztPvUDRjcRGSK8++NfiHxL4S8IP4h8Ptp7R2rAXEV1GzlwzAAqQRjBPOa1Pg/q3iXxJ4Ls9e1+WwDX6+bBHaxMojTphsk5J603hpex9tdWvbzDnSnyHbW8pA8p8H3FPTg4YY469xXnfx18Q+J/B/hB/EXh86c0Vq4FzFdRMxcMwUFSCMYJ5zUvwv1bxn4k+HS67fXGlx6hfwmSy8uBvLhHRd43ZbkZ4NWsNP2Sqtq17EOoublO9nCsm1+R2OOlZssTxygEbea8r+CXj3x74z8ZavpWq/2JBZaJJ5d55UD75GJdRtJbAGUJyRXqfjTVrbRPDGoaxdriOxhaQf7eBwo+pwB7mivhJ0qipvcdOsmuboTIoPybs+tSyxrtB2j6ivP/gR44Pj7wpLfXyxw6naTtDdQxjaq91IB5xjj6g16Lj5eAMdqVSlKjNwmtUNTUlzIqNDn5MjB71G0YHsB61cZQBknAP4VDIvHTnOevSoKKcse4ZzxVWRHXjt2rQCndz0zUUoHmFcc00ykzPYdupqKU4HHNXJo9rcjOapuHLsAwGDzVFpkDAlflH4UxSSx4PpUzBssoHOO/eoQrgnIPvQWiORccE4z2FVnXYSxOc1ZPqcegNRFvlOeTSsUtCujgdVxnsRRUgXPYfhRQkNpMUKpPzjBHtTo1y2WyQOxoUHGWY8+3SpFP8IXI9aAJIhl8A8D0q5bZIz1wPXtVaJcsDgY/WrtuhznHy46UGbZaiGVyvGKnXAGCKghOSFHFWVXnJosZNkb8KcVEPY81YkDIMgZHcU1VAyQvJ9aGhpjEXJOQPrUnks7AKpOafBHnGTgdziriptC7e1LlJchiQpBGWkALdlH9a8o/avQ/wDCn7qTt9rgxj/er11hk5xu+tebfHvwl4u8aeHIvDmgjS47SSVZp5ruZ1fKnhVCofxPtXTgWoYiEpOyTMazbg0jy/xppHjqX4L6FfX82l6n4Zs7S3ubixtleCZ4woxuc53AA84x64r2X4Y+L9H134bWuvWVqNM0+1tyjwE5FuIhgrnuABwa5C48JfFK/wDh5D4Fnfw1ZWwtks572KeaSRogAOEMYAJAx19ava78N/EGkfCC38B+C5rF/OyL+6vXeMuCwZtoVW+8eOeg9a7q86VaChKSvzdNrefS5jBSg7rt+J5j45vPDPi74WapqM98f+Elur9tThj+zyEqo+RIt23H+qA79a9g+AXjBfF3w1sri4bffWYFrd9yWUcN+K4P1zXX2MWpJ4XiimsrFdQS2CGCNyYQ4XG0MVzt6DOOnavIvgp8PvHngbxdfXFxJog0bUnJubaG4kZosElCgKAHGcckcVnVr0sRQnBuzi7q7/BFRhKE0977ml+1gFPwhuHU8fa4MD0+avQPhYSfhr4cU8j+zIP/AEAVx3x18IeMvG2iDw/oaaPFYM6TSz3U8iyFlz8oVUIx05zXT/Cqz8RaP4StNH8SQ6es9jGkEUlpK7iSNVABO5Rg+wzXPKUfqUY8yvdu3UtJ+2btpY534y+IdKt9e8O+GtSuhBZy3H9oXw2M2Y4jlEIAJ+aTH/fJryjwbr+leEP2hrqLSrotoHiJtqsUZFjkc5UYYDo/H0avX/Bei+NYfiNrfiDxHDorWupRRxw/ZZ5Hkt1jJ2phkAIO4knPWsj9oX4deJvHh0iPQk0qAWJaQ3NzO6SAn+EBUPHAOfUV14erRg/YSfutau+l9+26MqkZv30tblz9phAvwa1rAwP3X4/vFrY+BO7/AIVD4ZZD0sFyPxNYHj/wt8RvFfwttvDEi6EuozBV1C4a5kCEIwKlPkyS2MnOMVhPP8R/hz8PtM8M3MvhWGaX/QbC5E9zJK7HOMRrCckZ69OlZQoqphlRjJX5u/TuU58tTna0sdV+08T/AMKT1vjGTB/6OSsT4Px/EtvhtoP9l33hiOx+yr5Cz2szSBcn7xDAZ+lWvFfw88a33wS0vwJp8uly3LRL/aN1d3Mn3g4fCfISQT644FdL8MNH8Y+GvhzHoWoWukzanYRGKyMVxJ5Uo6rvJQFeTjgGmpRp4X2cWm+br22uKzlU5npoedfslLL/AMJx8RhetE1wLyPzWjBCl/Mn3FQecZrtPjB4g0eLxH4c8M6td/ZrJ7j+0b07GfMcXMaEKCcNJtP0Q1h/BX4e+PvBvjTV9V1Y6DPZ61L5t35FxKZI2y7DaDGAeXI5NdV4G0Dx3a/ELXvEXiSPRDa6lCkcH2WeR5LdIz8kYDIAQckk561piZ03iZVU07JWs+trfgRBSUFE8Y8E6/pXg/8AaKu4NLui/h/xE4VGMbRqsj8qMMB0clfo1fTUj7U4IHbFeW/tD/D7xR8QH0iPQU0q3Gns0n2q5nkSUMf4AFQ/Lwpznr+vd+F7bxBB4etovEwtDqaR7JntXZ43I/iBIB5HJ46mufHzp1qcKsXrs1fXTZmuHTi3F7G0rKyDnJApvHJYfhUdvGyj5QQT7VJIGDAYP5V5ydzoa1FQZGTjr2qhcKftBZRkDqavKW5GP0qFwMHNWlcE7FSZf3ZzyaozcMDgDPBrUKjGKpToecEE1RSZVcE/KFBPY1UcEuRyOver6jeSCpzg1XlQgHP3vU0GqZSYKUIbk9qh28lWJIxxnpVlwFGCoJHpULHcc/dI7UFojCkkhBwKKcS6Nw2c+1FICZYwAzHqfWnRRksWUZ5+bAoYvuwCOepqe3+6DtAIHWpTuDHImFH970q5Ep2c96gRQSSM89TU6BlzniqsYtkkWQewqwCc8GoEXj0qVCMkGqRDJQGb+IAEUpQg5YA/jULZA4J60qFgc9aTCxQ8Ya/D4d8M6jrdzt8uzgaQL/fYfdX8TgfjWb8G/GqeO/BcOtmOOK6DtDdQxk4jcemecEEH8a574m+INCHjHw94c1vVLSysEc6le/aJAocRnEUfvl+ceiV558C9d0rwp8btZ8J6fqdvd6FrEmbGaKQMgf7yDPrgsv1Ar1KWDU8M5W97f5djknV5ai7bHp3x18f+I/h3p9lq+m6Zpl7YTuIJBO7iRJSGIxjjbgfnXW6PqPiy+8AJqElrpSa7cQCaCBXfyBkBlUnrnB5968z/AGy8/wDCsbAnp/aidv8AYevW/DLkeGNKJGQLOHaR/uCsqkYLCwnyq7b/AACN3UaueX2nxN8Xj4Ty+NLnRdN+1z3kdtp9pEznzSZPLO7n1Bxj0qLxf8SviN4a8SeH/DmpaJ4d+2a4VWLZPMViJYLhj9T2zXY/s/pFL8JdJSWMOpec8jOD58mDXn37RJP/AAvT4ajB4uF6/wDXda2oxoyxEqTgtOb8NjOcpKKlfsdx4S8V+K2+IeoeEvFmm6XZi304XsNzZyOyyqXC9W6Y57dqztN8fa54z1i/tfh/pdjLp9hJ5cuqai7+VI/92NE+ZvrkdvWus+LjTxfDTxNcWeVul0ycIwHzY2Hv+dcJ+yEsD/CaIwj94t9OJSO7cYz/AMBxXPy03RlXUFdWVunqapyUlBsmtvifrHhzxnbeGPiNpEGmm+4s9RtJGa2lJOBndyvOB7ZGeOa0vjd4x8QeBtBGu6VZ6feWkbiO4S4d1dSxwpXHBHrXLftpWsLfD7SrxwFuYtSVYW74ZGz/ACB/Ctn4hQNq/gLwLpOpoZH1HUNPS7R/4sJvfP5VpCjRl7Ks46NtNenYXPL3op7HT/CnxbF438GWOvQqsU0oKXEKHIjlX7y/ToR7GuS+OfxZvfAviLSdB0iytL6+u4/MlWd2AjDNtToe5z+Vch8Crt/hx8W/EHw71SbZZXJM9jI5wDtBYEf7yfqlcx8dNPmu/C2n/Eq5VvtGs627wZ6paKuIF/FU3f8AAq2o5fSWL95Xg9vO+xE68vZ6b9T6r0c6m2l239rrbpflf34tixjDei55rzHxf478PW/x98PeG77T7eeWKJlS9kYlrWeUfKFGdoyAuTjPzCvTZdXs9P8ACra9eSAW8Vn9qkbPG0JuNfKnxNn8N6z8M7TxPB4k01vFw1FtTmhjnBlAlI/djvlAsf8A3ya58vwyqVJOS0eit0bLrVHGKsfVfirU30fwxqerja5srWWcKxOGKKSB+YrxbxL8WPiP4c8A6b4x1Pw/oMdtqDqsUAml80BlLKx7DgdM969V+FHii28a/DrStdGwyywhLpccLKvDjH15+hFeZftoZHw0sFChVGpIAAO3lvSwdOCrqhUhd3FUk3DnizobXxv48tfF/hXT9f0fRRp2vhtlzZySs0bCPftIbvyP1rHvvid8Qbb4wR/D1NF0E3Mp8yOcyy7fK2l9x75wDx616/4WiQ+GdLZlBZbOIqSOnyCvCdZI/wCG1NPYjI/s4dP+uD1pQ9lUlNOC0i/vRMnJJa7s9E+KHxCt/CE2n6XFaSarrupOFsrCF9pkycbmP8K54z9fQ1jeJPE3xQ0Hw7ceIr7SfDV3bWsfnT2VvLMJkQdcOflJA9u1cH4gmZ/2zrVdQP7tLdEtN3QZtsgD/gRb8a9+uLNLm3eC6ijmglBSRHXKsp6gjvWdWNPDKmuW91d/5I0g3Pm1tYqeHtXXWPDum6v9naD7bbR3HllslN6hsZ74zXCp8VLU/Gs+AmSMQCDatwWOTcY3FPTGOPrXZeLdSsfCvhS91Ro44bTT7YsiKAqgKMKo9OcAfhXy/wDE6fw/F4R8NeJdF8R6fceKLG4+03ghmBkeSVzKfc7XOPpVYHCwrylzLR6LyYVqjglbofWzzADjOcVCWJGFWsLwNr1v4o8L6drlsRsuoQ5UH7jdGX8DkVvAcccYrhlFxk4vob6NXRC4IBPeq7huvFWX689KjfkZPHYUxoq7GzyPxBqG5THI6GrT8NxkH1qGRCcnGPxqGaJlGaIkfux26iqwQBiDjJ65q+w25wOT1FVZ8hhsULgfnUs1iyEx7WJ5INFPXJHXHfAooWwx6KACSOfSpY4zvOSdp6AUzaUwcE59DUoc4GRzQhNk6YQqvBzUqZz6VHH8xBA6cVOFzjI5qzJscATj0pwGCTSqvr+FOAPegm4jEsAO1DllQlF3EAkDOM07aCRzzSke9IZ5/wDDfTPFQ8Xa/q3ivQbKEagyNbSrcrKYkQbVixjp1OfXNYfx58BeLvFfiPRNR8I6TaxzaYu/7abpY2LbgQu08/KVzn/ar18DODzVy2DKpwTXZDGzhV9qktrW6HPOinHlOB+IfgzWPiN8Ko9J1VbfS9bGyYLv8yJZlyMbgPukE9Ome+KzPC03xfsPC8PhqbwvpbXcEAto9UfUh5QUDarmMKWJA7d69WYndg8CpcEID19azjjGo8jimr3XkJ0tb3MTwJocXhbwnp2iJN5wtIQjyHjzGJyzfiSTXlHxa8IfErxV8StF8SaZ4csEstCmBthJqKbrgLIGyePlzgcc4r2uQFlLA8jjFTWs+1dmDtP3gR096ihi5Uajna7ffz3CpSUopFezjn1LRlXWdPS3nni23Fr5olVcjBXcOGGK8k8K+BvG3ws1/UJPBlva+IfDl/J5jafNc+RPbv2KsRtPHGe+BxxXtixB8KzcHkYpzqVbbt4zwQeDU0sRKnzJLR7roKUVK3dHj+teCPFPxG8TaXqHji0tNI0LTJPNg0qG48+S4l9ZHACgew7Z9au/FTSvHt/4u8OXHh3w9ZXmmaNci7dpb5Y2uHKldoBHyhQTzz1r1cxkxkY4oiAJKnJA71axklJOysrpLpqTyKz1PF/j18Jb7xvq/hzWNHIt7yGYW9+/mBStuedwPcr8w467qX9ovwP4m8U+FNJ8J+EtFtXsbMpL58t2sfl7FZBGFPXgg5r2qQEkAE1HIvAXOAVPOauGPqQ5OvLsS6cZX8zxXxLpPxP1X4W6N4ZTwzYG4jMUWpZ1FdssMJXCjj+MDn059a9I1WyefwjMkfh+2luprMq1jvVVLFMGPfjGO2cV0US4YJyQBSBQQeM/Ss54pyskkrO5ailfU8K/Zt8G/EHwHe32la9p1ouh3recrJeq7QSAcYUddwwD9BVz9pPwr468e2dt4f8AD+h2rWEE63Bu5b1VZ22kbQh6AZ655r2pIkY8/WpiqoN7c+gFavHT9v7flVyHTXLyXOb+H519fClpb+I9Lh02/to1gMUVwJlkCqAHBAGM88V4zqnhb4lP8eYfiJH4asPs8K+QlsdRTc0QQpuzjg85xj2r6EcDmaUHjhRnrVJ4mlYuW/Ks6WLdKUpKK97Qr2akld7Hk3xl+GV14uvtP8Q+Hr1NO8SacQ0Ezk7ZAG3KGI6EHODg1b0nVvjNLbRWF74Q0GG5ACtfvqH7o/7XlqC34V6eECEZ6eoqV1U9D+BqoYqXs1CSTS2v0LlBXujyX4p6P491Sy0HS7PTbDVreCeG61WRp1gW5KNnywhzhSQD36Cuj8baOdQ8EajY2mjQXdxc2rRLamRYwSwx97GBjOc+1dhN8zAgGq7rztIo+sO0bLYagtddzx39nbwt478G2V1oXiSwthpjsZ7eaO6V2jc4BTaOx6+xB9a9bYbSc8irIHbOKHjQ8kUV6zrzc2rNjhFQjYpPyOKiYDBB61alABwKrSZ71kaJld+D7VCzYycVMxyGz26VEQSOnGKRSZBIgdd2T+FVShBO7nnirMpwMAcjrUMpOOhIrNmsSBlGeOlFPZGwD396KEaJj4CWU554p/8ACPrRRQiCzDymT1zVqPpRRVoynuSjjinADP4UUUyAcAHj0pq89aKKzKWxZhALDNXdzdM8UUUzORFIoz0qaPp+FFFZiewjqCpOOaAf3ZPcHiiikylsWLIkwMx6jkH0q6AGQZ54zRRTMpbjQcRtjtTW+7G3c0UUiR6geYD70jAG5YHoF6fjRRVyAkwMHjrxUbfJkLxzRRUoFuEXzSnPPFOiJaY55xRRT6gyveEtcbW5UHAHpTZVCpkDBooqkXEqszeaozwalI6CiimNgVXnimXCLuPHpRRUITIE+6TSjoaKK1Q+hBMBuqpcfcFFFNFRISAckioJf9YR2xRRVNGiILj7+O2AajIG/HbFFFZmkSvMSH4NFFFZyepvFKx//9k="),
  expedicao: images.fromBase64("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"),
  interromper: images.fromBase64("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"),
  confirmarint: images.fromBase64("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"),
  auto: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAfAD0DASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD0HWvAuv8Ag6S0/tXT3tftYJgJIbzBx0x9R+dLDo1zcWzTwNFdFFLSRRMfMjA65UgHj1GRXtXwb8ZQ/El5vEXiqCS+Nhqwt7JUA2WglA2jb3XIGPSsX4t2Gh6TfaZ4p8MabLpt3ealP+9kOBMUKjITPClw3bnmvjZ4OmoucXp+J8k8LTcfaQfu/ieOyMAhYnAHevOdVMd5q062rpLu+cBGHT/Ir2H4oeHHk+IN14Z07EU2paglnEqniLzSC/0CKXP0WuG+I3iW1+IGmW/ibTzEING1a48NnysfLZnMtg5xx90SJnqSBWMMJLllJ9NDkWFk6c5X2OF+aJirAqy9QatJOoKkuq5HAY4pPEeitoh8Nlbx5zrGkWWpF2jA8pp5HUqMdQNg612/hfwz4e0jxj8WtG1y61K4Gg6Xq0FvLb2kLZjimSNpRuYYlGV2jpyeaz+oyqS5b2/4a46eElOXLe39XMC2JwrHkjjitaNiVqpolhaPomra7d3+pw+H7W+j02zjgtoWvr24aPzdmC3loFTDM2T94UeJp4/Dmj6NrGnyXesaPq3nJD50CxXNtNCwWWGVVJXI3IQynBBrzZ4Gqk3o/Tc3eFlFXR3H2ifw5LdJ4T1nyLS8YST2kkypLEF+YDDEbipAwy5/DOK6T4Z+P9Avo7u98W6vJdalozGTSNNbIjmZcsQ3ykYZ8ckgmvCV1SS8u3uCMFVwBUtjaSDUhMCNpUbvWvQjXnBudr2+45YYlQlHlXy6Hbt8Q5ofEmu+I/tEi+Io7G5OnBYi5W9nYR+bnBUbI2kIz7VhDx9qGr+H/Emg+I9au73TdQ01ntTNAreTfwussDDy0BAbayE/7VZ2sJiVXiGyQrjdWH87SeUxwc4JHetqeJqx5ddPzv3IWNnBWj0vfzOmeXw94j0Pwfd3+q3dnc6Lpdvpl9pMOmyyz3H2eZ3RoJQPLAdXAO48Y6GtE6zpk/xN+JOoXc09lo/ieHWbKPUDaySfZ/tMyywu8ajeV+QA4GfmrP8ADk8dl9ohKCRlXcGPrVObUWbT5XcZllmyxHoKVXHVOdKMUrb+eljpp4uTSkl/weho+GbiwuvDOreFp9TWFItXXWNN1mKxuHtnm+zrBKkke0ShWREIYLwR05qv4wke58PaF4f8OXLXMWmyXV3d6lcW7Qrc3FwyFhHG/wAyogiQAsATk1Ss7rbGfJJjz1xV0XLSdcNjuetcc8bUXwRSe1+tux1PEe7ZI//Z"),
  jos:  images.fromBase64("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"),
  tribos: images.fromBase64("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"),
  bussola: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAeACADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5m8A+APE/xX8W2fw28EQfar2+lLSTSttVVHMlxKxOFRFBYk8ACvX/ABN8Vvg7+zZbX/w//Zq8E6P4v1S1tY01/wCJ+t2P2uPzXHzC0jIKRRhsqGOd2KwP2U9UvPC3wO+NfxN8P3EUOrWHhC2sLK6cjdBHc3IEpQn+Iou36Ma8++BPxF0r4V60njrX7y2udKe3Nhr/AIbFw8c97ZzMqSDlNpwDuBDZBUHtXhV4OpOcfs09FFaXe7/Bo0w8VQpwa+Kd7vsdT4G/ae+Mvw7vvD412HT9Y0m006RdM0PWNNjkguLKe6kkeNVKnYGkD42jIA44rrfEXgj4Q/tL+A9Q+K37O2hR+G/GGlmSfxJ8OLeYypcWy433ViCAcLyWTsOldf8AtDfsx+FdW8N6p+01+xvo/iPTfB1jFbxa4Lm682C7tpwFeWzYEtiPJDgkYPTHNeOfsj+KLrwL+1z4Kj8Ca6tzBca9DY/bZ7UR+ZbTuI5FZXzglSeQevQ1zUpUq9KVeh7s47r8016HRUjVpTVGr70ZaJ/qmN/Yv8eeFtI8beIfgr8Srq3g8P8AxG0B9Furq5YiO0utwktZiR0AlUAn0Jrz74heAviH+z/8UZ/BHxJ8LQwatpQK+TqMIlhnR1IWWMfdkRlIZWBx0NYniXQf7L1+Xw40+4RxmSzlB5Cf3G+nY16r4O/bRj1DwfafDT9p74U6b8R9BsLc22m3l5M1tq1hF1CRXagsVHYPnA4GK9NuVS2LoLmhNarZ6dr/AHeZ5sZQlFUKsrSjs/8AhiL4G/tn/EX9nfQE0X4Z3Jayv5LhfE+g6oWl029gfCiJImJ8vK79zLySw9K1/wBnTwva2mq+Jv2srrTI9C8K+D7ea98MJqM4cTasc/ZbaNRzMqyg+2BzzRH8cv8Agnv4Va31zwv+yF4i1LULRc29p4i8YF7NpMkgyoozKBnGOM4Fea/GT9onx3+0DrNkNds9N0jSNPgEOj+HNCtBb2VjECT8qL99ssfnbLH1rKjQ+syaoU+Tm+JtrVddE3950Vayw8U60+ZrZJP82f/Z"),
  missoes: images.fromBase64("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"),
  mao: images.fromBase64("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"),
  ajudar: images.fromBase64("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"),
  pergam: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAhACQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD9DPAn7Ev7VPjbwdo3xBsP2rdWEWrWEd0+nzXk0Zj3gMF3AkHr6V1Nz+x/+2oUjt9H/aCMC4w0r6xM+B9Ngz+dev6Hc+HLH4SfDe18U/FS48Oyva2S2cdpdrCNQk8pf3JDA7lPoMVy3xj1X4Kp8Rr638Tftp6/4Y1AFfN0Ky1qKOO3O0cBDGSM9etfG040UkrPbX3jneCp1EpuT6dTltE/Yf8A2tbXypr/APbN1MOAfOjWOR1JJ7ZYVY8W/sh/tWwaJLNof7WuqSTRxlvndoxxz1+aov7c/Z1kEqD/AIKI+KTgZYL4hhyuP+2NetfAfUPAt18O9Yl8A/HC/wDHduGk8y/1K/Sd4W2f6sFUXA78jvWijQvb/wBuHLB0pK6bTXmfl74v+IfxxvNfnbxJ8UdVvrlG8s3LyBt4XgYOOnWiuu0G58I6jZvLqhi81LmRCGBOAGPtRXhT5lNpHxs86xMJuOuh9y+FfEngTQ/g18MP+En+HOoeJHupLdLGWGz+0nTpmQHzWJ+4o6VzPxz+JX7Omi/F3UdO8Yfsja/4h1SJ1E+t2fh/zY5zjgh888Vd+Gf7U3iTwN4K0rwPqX7MXj2WTTLGOA3VvpO6ORkAG5T+FaurftseLbJS9h+yT4/nYjgtpwWuiE3ZNM+0hicO6MYt9F0Z558PPF37Mnj7xha+FrL9gzxFYte3YgnvLzw8FihQnHmOd3C+tfTOgfC7wB8M/B+paJ8PvClnpFtcwyPLDZRbQz7Mbj6nFeBan/wUH+Jlqpe0/ZL8Sx7HCzfa8x+WT2b5eDjmr0v7b/xMvNOYXf7LXieFHj5eNWOMj/d5puqk99RPFYSkt9fRnx54Q+Hul/2XIlzLdM63Uqkk/wC19KKm1nRPHq6rc3GqeHNT097id5o7ae2dWVGYkZ4HvRXI5Js/L69DFyryab3fRn6kaL/yCbX/AK4J/wCgipo/9YaKKaP2Kn/CRxNn/wAhDxj/ANfcf/oquq0r/kCWv/XGP+lFFZ/aRX/LxHzh+03/AMlDh/7Bq/8Ao6Wiiig+Nxf+8z9Wf//Z"),
  atrib: images.fromBase64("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"),
  abandon: images.fromBase64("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"),
  despacho: images.fromBase64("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"),
  autosel: images.fromBase64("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"),
  atribb: images.fromBase64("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"),
  xdesp: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAhACIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDw79lr4G/CP4n/ABusvDnxt8bQ6JoqlXEMoZTqMm4AQB8YQHuSRx0pf2rv2T9b/Zr+Ll/4bksZG0G+uHm0C+2fI8DHcI8/3kBwfpnvXR3vw3t7uJla2BPbgV6z8KfiboPi7wUf2cf2mmkvdFlATw/r9w7SS6dIOEQseQo6K/boeDXw2NzLH4TGrF0pucLWlDst7x8+504TD4TE4f6tNKM73UvPsz43uvDUFtH5rnjHevffgB/wTy034l/s+eJfjL8VPF0fhNnjRvCV1qcvlRNsyWeQHqj8KO/GRmrp+DPhj4F/HPT7L466Lcat4VjkaW1ubJdy3ajmMsB97BAyuefcGrP7QPxV8XftF+IEe/tJNN8M2B26J4djf93CoGBI4HBkI79hwOKeLzfHZi4U8FPkg7Nz8lsku76+QqGBw+X888QryV0o/qz5budEks7mS02rN5TlPOhbKPg43Kccg9RRXtI8A2wGPsg/KivcWZVbfEeS6N38KPZtX0y00y2eWXA2juar+FvC2gknxx8QIC9hF/x5aYCN1yx6EqeT7D8TVvXZf7T8RfY2heSK3bPlRrkyP2HsPet+08Pajq00eqa8qZjXFvCi/LEPb1Pqa/P69erNcidl1f8AkfT4eGHw8PbT96XRdPmjD0bxc02mSeC/iXpqz+HryVmtJbkvLJpQP3VViSdo4Ht24rl9Y8KN4J1b+z57kXVjM2bG+zkSKeQCRxnH516TqXh20vrc27xjGMYx1rmdw0iObwzrOnS31my/6FEOdj5+7nsvf2rOnUlQlz0NnvHv5ouM6eLp+zxDs1tLt5MxBYaaRnA/CipP+FZ6u/zi6RM87AhIX2or0Vil3PO9hT/mX4nbaZ/yH5/wrpx/qDRRXkyNVsVpuv41i3v/AB9n/eooop7gWl6D6UUUUwP/2Q=="),
  balao: images.fromBase64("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"),
  balaook: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAmACgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5SutX8VfHDxvHo2nlU8+TbbxyP8kS56mvon4cfsnfDvwdaJc+JLUavflAXknyIlPfav8AjXl/7IHhrRry/u7/AF3w/cBrbbLHfsMRN2C89e9fSltr2kXczWlnqttLIg+eOOYFl+ozmvp8fi60qjVzxMJhaUaabH+HfDvhHSIHsl8Haets5KyWz26tHIvTkVyPxc/ZK+EPjuxfVvCOnjRbphybckqr+jL3FdWdd0hb3+zW1S2FyeluZhvP4ZzU01ys0culJqAikuIWVdkg3gEfeA9jXn1MxlhqTnXlaKW76IrF/UcJQliKrUYxV29lZHyH4mbx58CvEVjo2qyyRXNmXWKdCSs0W7II9RyePeiva/2n/hjBqvwVa9vL1rq+0CHzY7+cfvJQMbg31orryLjDC5xg/b4eb5U7bdj43KsyyXPcO8RhW+VNrWL6P8ib9maFfEnwVttCSZVSGOW2mdT84YknP5NXL/C79kTWvh38Tf8AhLdV8TtJbW8zPb+TIQ82TwH7d+awPgP4/v8A4c6jJmN5LOVx9pgDds/eA9RX034Z1/w14+sFn0nU4pHZMhQwDj6jrXymfz4j4bzmeLmvaYOpbZaw8zycyzrPckzr65W/eYJ2TUV71O27t1R4DP8AsleJdQ+NEvj0eIY2srjUPtZfzW86PnOwD07V7dJ4Ys9LvrjxDZWaSX86qhklb7qgAAfTv+NdE1nDpMIjiXdMRz7VzvinxFofhmxk1bxJqkVtEnOXcZJ9AO9eHiaeZ8aYmMal4YSNttHUfn5HLXwuM4/xClPmpZfF3XSVV932j+ZxP7SHiOPRPg3q4v2VnurcW0YH8Tt6CivKvi38QJfijqoleGSHRLMn7NCw5uG/vGiv1rJ+HKOBwMaUUoLoktj7mlUwmXUo4bBwUacFZJbCy+H00u/keFx8jY+tblroT2zxeIdB1GexuSuRLbyFSD3HHUUUV92qFGtz06kU49j5p1JumrvffzPWL/4gaknwQufFTSP/AGjFAbdbgYz5p+UP/WvDn8OT6wia34r1q61GY/Nm4lLAH2B6UUV4WS4LCwnVagtHp5HrYurUjCEU7KyIZ9LW/fcdqoB8iAdKKKK9rkjJ3aOWLdj/2Q=="),
  pular: images.fromBase64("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"),
  acalmar: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAbAIwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD9hLaz8tWjBUhh9418x/Dv/gq38APiN/wUd8S/8E3tI0+4i1/w5pjSRa8bpDbX99FGktxZRoPmEkSMxJJ6wyj+EE+n/thftJaF+yX+zJ41/aI8RyRiDwxoU11AkpC+dckbYIh7vKyL+Nfz6/tHfB/4i/sCar+z9/wUs0D4oWus+OPF143ifx1Hb6rHNJa6xPcvemCRUYlFktZhE6n+JJfXA8eMeY9VOx/Svd39vp9u2o3V5HHGgJeRjhVUDksT0A9a+EPFH/Bbrwh8WfjBrHwA/YW/Zd8a/Hi80WQJq+teGZYLPS7RskfLdTnawJUhSQqtglWbFT/8FUP2roPHP/BFzxj+0b8CPEU0dr4t8F2Btri3bmO3vriGCdNw6MElkQ46HNcB/wAG1vgLwf4d/wCCbFn4v8NzxrqeveMNRm1uRUw8skLJFGjHqdqKCB0G8+pzmoqMHJ9yldux6d+xt/wVe8O/tDftPXX7FHxP/Zn8d/DT4k6Zp015c6P4iihnhMMShi3nRkHlWUg7NrZ4Y19HfthftQfD79iz9mnxT+0Z8QYjeaf4Z0zz/sUDqkt5O7KkNuhPAZ5GVeemSe3Obpn7IXwY1D9r0ft0TaXqCfEKPwkfDsjR32LWSyL7t5i28ycY3Z6dq+Qv+Cvv/CI/tmftU/C//gmBqnxBt9D8N3Fld+M/iZqDXyQPbW0SSRWMBLkDc0xLbfQqanlU5q23Udrbn1L+x5+2J8Pv22f2a/Dn7SXw9jewsteidbrS7mRZHsbpHKSW7MvBZSPTkEHvXz1/wUw/4Kz33/BODxJpWi+Nv2U/EviPw/rUA+yeKbLVora1+1ZYtajdGx3hF34OMg8Zwa+Nv+Ddz9oTVP2cP2o/iF/wTR+LOsW8kV1q9xe+G5o5hJF/aVr+7nWJgcFZoESQY/54+rV7l/wdU28cf7DXgmaNzh/inbkjtn+z73n9KapqNbla0Yub3dD7U/YH/aU179sX9nHTfj3rPwL1r4e2up3DPo+k61dxzPf2ZRHjvFZVX92+47cjJC55BFeS/wDBTj/goxrX/BNvw7ofjPWP2atf8Z+HNWmdLzxBpeox21vplxuHlwSbkcguNxBIAO3GSeK9w/YUWKD9h34P/uhs/wCFZaJkheR/oMPpXyx/wcJeDdQ+Iv7LPw++BSak0D/EL4z6FocTIRnEryZbkHodp/CiCi6qQ7tI+jf+CfX7XHw//b2/Z50f9pLwTYT2FtqE8lveaPczLJLp93C2HidhweNrAjGVYHvXln/BWH/gsX8If+CZfj3wv4C1n4Vah4x17xJZTXrWGnalHbGytgyxq7l1bJd94AA/5ZtzXwp/wb//ABp8WfsJ/t3/ABK/4JkfH2+Fmuo6hOdKad9sa6rZgklM4wlxa/OD38qP+9Xy9/wV+1X4i/tVeP8AXv8AgphdzzjwXrnxPu/Bfw/Rh8j6fpsPyTL6B2EjccbzJ6VtGjF1bPboTzH9Cn7KvxY8YftB/AnQfjV42+DeseANR1q0eU+FtclSS5tYw7BGdgAPnQK4GAcOMjNeNfHb/gqt8CPgD+3l4E/YR8VafcT6x42to5JdcW5jW20qWZnS1glUgkmR0x22h0POePZvhF8UtOb9knwp8cPFmrw2ulR/Dyy1rVb1yFjhg+wJPK55xgLuJ57V+Av7dnwn8UftE/s83/8AwWRi8f29t4p8S/Fe5mg8OxatEbnTfD6GO302RYg25XjlgIJxyJFbsTUQg5Sdwu2j+jDxZBfab4bur610h726trOSWC0tpAr3MqqWEak8AsQBzwCa/M/wH/wcSePfGPxl1L9mrwT/AMEzvHeo+OtNnuE1Lw1B4ig+2QPB/rg6+TgbcHPPpX2b/wAE0v2wbH9u79i3wR8e9OuYjqt1Yiy8VQocfZ9TgAS5QDsCw8xc4+WRT3r8grT9qnwB+xD/AMHC/wAY/jj8QvCfiPV9G0y51mO7tvC2lrdXKh7aPMpUugCA5LMSABU04KUpJq9im2krH6Hfsdf8Fv8A4K/tJftHP+x/8Yvg74v+EvxIknaC20HxVEhjuJwu8QCRdrLKU5AZAGyNpJIz9wPH5bERRRgE5+/jNfiR+xd4S8ef8Fpv+CxA/wCCjPgzwpa+D/h38N9Z02e4F7fxPezPaRA20Txqcl5WALNjYqgqGZl5/ceSS6JH9m6aksYHLvFuJPv/AIVnVjGMrISlfc/Lj/gu78UPiv8AFv4l/D79jrSf2U/ij4q+G1n4m0/X/inrHhLw1cTxalZKx2WMEkXBIBd3yy4ZY8dDR/wUt/4JCf8ABO/4UfsEeLfFfwI/Ys12TxndWVvD4Ul8G217f6nb3ryI0bPC8zfusjbKSCQjNgFsV+nbcNv7kcmnPFG4JZB0xWrm4peRK1Px2/4I2eEfjh8af2JPiB/wSf8A20f2dPiD4a0PUdKvbjwl4s1vwvcW0FlDMyMYFaZVBkjuT9ojXkNlwcADPn/7IPi//goX/wAEI/FXij4CfGn9kLxH8Svhlqeq/b9M1zwbbSXEcc+An2iCVUZVEqKgaGUIwKAjod37bQxoJSAvU80/xCSgDIcFomzjipdZNu60Zooux8Wfs/f8FNv2rPjj4kn8d2//AATv8aeD/hxoOhXd/qmseKZ/L1m/ljgaSG20+xChrhpCqjsvzfeBwG+aP2CP2YfAP/BS79rb43fHb/gpX+wx45g1/XdVg1LwifGemX2n6dZ6RGq28Vmjho986oseRgjCEg9RX6masok0m3uHH7xYQQ/Qj8aueGbu4n1GDzpS3mKA4P8AEM96zVTlT5dCpRd0fhH/AMFL/wBjjxb+yf8A8FHPDHxA/wCCXv7G/wARLO38DWun398+ieFb670yW/SQzZgmXzDIjRMscgJAyrDua9q/4LufGD45ft2fsufCf4Z/CD9iP4v/ANp6hcReK9ZWfwRcMumYjubUWT+UGPmhmZyCB8mw/wAWB+0Gioiv5QUFSxUgjORk1Sgt4or8qinGZOCxI4PFaKts2r2EoXZ+TV3/AMFRf2v/AIdf8E8vDnwH+B//AATe+PenfFDSfAlpoEeu6j8P5hp2nTw26QNeQnDPKQqlkVo1AbbnIHOB+2p+0B+2Z4iX9k3wl42/Y/8Ai38QtW+F+qaJ44+KevWHgaUxX94YY5BbQeSmwyxK8gfcEAkVQcEMa/ZKeKOKESxrhsA5z7VHokj/AGJJS53S3PzknrTjOO9hWaPxe/4OBv2CPi/8X/jH8J/26v2Sfh34ni1zxva2ela/Z6dp8sWo6bdvGr2c86xZaF/LaSKRicIYVBPPM3/BbX9lzxb8N/2EPgj/AME3/wBnX9mjx94x1Pwclrqtxr/hfwxPd2CFYJ4bne8QY+fNPI8u3HCtnPIFftACWaQk8r8qn0FJfKtvqEohG3dsLe/IpxqtJeRDjc/Fr41/tdftf+K/+CL/AIT/AGMfAH7C/wAabLxve6VF4S8WXA8D3Wy206yS382dNq7iLiJ0Rcqo/wBeM/L830Gn/BIr/glfL+w3P8cLT9hLxPb3L+AGvxpbw3sniSKf7OTtW2afBugwyE6bvav0fAEUE7IMFiA3vVcSyfKu84wOPxrOdWTehcYqx+In/BvN4+/bG/Yp+JXiP4BfGX9kv4rweA/GcUupadqNx4Ku449Ov7WCRyzeYgUCaJPL4JzIsQ75rG/Y71b9oaL/AILfaz+2f8Qf2B/jFbeAfiNrV/peL/wBc5sra/VbaKW63r5QjUbDL8xCrvPzYwf3fsJpGupFLcBScYqx4mke1tbWO3OxXALBRjJxVOsm2+XcGrH4R33wc/ah/wCCLn/BXzXvGX7Lv7OXjfxv8I/FMP2qfQvCejXF3HLpM7lmgBjVlWa3mVvL3H7oGThyT+yfhn4w+IPGvhHRvGOkaPqugwarpMF2mj6xbeTeWnmIH8udOdkq5wy5OCMdq7XU3ay0G2htsIsj5cAfe+tV9KsbOW13y2yMdx5K1lOo5JX3BJR3P//Z"),
  maook: images.fromBase64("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"),
  irbal: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAkAE4DASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD8p5yJH3uuXPSvoT4A/wDBPHxr8UNIh8ZfEjWn8O6TcqrWtuIfMurhCMhtpwEBHTOT7Vxn7FHw/wBE+KP7QWj+HdajjmsbRXvp4WHyyiLBVSP94r+VfobqHxb+Fuk+O7T4ZX3jOxg1m4QfZ9KL4dgR8o9BwOBnmvpZzleyPCu1oeGyf8ErP2efsLRReIfEiXJXi4+2x4B9dmz+teD/ALRX7AXj34JaU/i3wdrH9v6NBlropDtuLdfVlBIYe46elfb03xp+Fs3jm4+GJ8b2ja3GD52nQvmQcZx9QOcdfam6d8S/hV4+8RXnw98P+M7C8v8AT42XUbDduYLjawPZgM4PXHes02ne4lOXU/KuGaJkV5kbaewGeKEukMoiCso6k7eAfSvRf2ofhrpvwv8AjZrvgrQxts4boTWYAxsjkUOq/hnFefW4IbcyZ657/wCRXSpXiVpfUviOBrFZBJ+8xjg8k01rXzYwDGSGH74Ht2yK/Rv9rn4f/sueHP8Agif8Jf2p/BX7IfgnRfHvxM1+TQ9X1yxS6/0QQm7zcQI0xVZH+zLy2QN7YHTF290X9mLwL/wRB8K/tzW37F3w1vvHx+IUXhO9udUtb2S3urdBNm4eJblf3zCNd2DtySQvQDh+sq1+XrY3+rty36XPzGvLWWwmMJXtwc02xvfmcTz7T7d6+/v+Cln7Ln7M13/wTR+CH/BRD4R/CiP4a+KPHmqyaZr3gywvp5LK8VVuP9Lt0nZnRM26sMHG2YA5IBP54XFuZbg7426fwmumjW9rHmSM5UuV2Z6f+yX8WNM+D3xy0jxXr5C6fIj2l9IBzFHJgb/wIB+ma+6bz9l74UfEP4x2X7QtnrlzNeReVOkFvcq0EzKuI5OmRxg4BwcV+aFxD51yFhfblQpx6E17t+zz+2F8V/gRbroMKQ6xoyp8thfkgxj/AGHHKj25FFSNtUTI+qtA/ZM8HW/x2u/jlZ3l3He/anuEt3lUxNK4KmQHGeeeDxU3h39lL4a/BzxVrnxoh8S3dpPdQTPI88wENmrHdIwPBPTHOat6z+1n8PdJ/Z1i+PNtZxu12ohh0pZAGN0Dgwk9sEE5x05718cfHn9rz4s/HSN9M1O4i03RN24aRpxKq59ZGPL/AKD2rL4tibXOa+OHxOufip8T9W8cxBmjuLnbAXwWMaDapP1AziuWs5rlnefKBB/Ey8/lVgQRLZq+0AgA5xUMjNIhVsxnI2gdTWiC6P01/bV8C+N7P/g3N/ZqkuvCWownT/H13d3wexkH2eGVtS8uRxj5EbcuGOAdw9a7b4W/ED4hfs3f8G6nhL4p/wDCh9C8Xx2nxsF7faD418KJqNlNpjSy7pzHKpCKSqqJx0DnBwa/OPxN+1j+1V418CzeAfGP7SHjrVNCu7dbe60TUPFV3LaSRDGEaJnKFRgcYxxVbWv2t/2o73wXL8LtS/aR8dT+HJNLFhNoUniu7NkLQJs8nyfM2bNoxtxj2ridCpKFvO51LExUrrtY+5v+C7/wu8Z/Hn4dfCr/AIKT/AHV9f1/4Q+KvCsNvD4ajBksvAtwsY3wJDGAlvG2xkc4G2SAqTgqB+YqtGGMh4DcjA6iuu0j9pH9pHS/hxcfBLwv8cfFlh4LukmWbwraeILiOwlSXmVWhVgjBznIIwc/WuUt7Ob7GsZOGVjwD0FdmHpyowtIxrTjOXNEkezt0ljwn3jgk1dsh+5ZjzwRg+lFFMgmkvb59KXQmvpvsSXDTJa7zsWQgKXA9SAB+FV54kiT5BjaMiiiqWwnsSPiS1j3KOQCR6mhUWTUDC4yE+6e9FFSZdSy8ztwQMDAxisjxP8Au7WMJx5knzn19qKKVL4io/EVNAkMjOrjO0HFaEShmJP86KK1mTPc/9k="),
  semener: images.fromBase64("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"),
  pergok: images.fromBase64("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"),
  espadas: images.fromBase64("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"),
  espadasok: images.fromBase64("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"),
  ecoener: images.fromBase64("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"),
  volta: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAbABsDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzv9pr9n/wf4c+LzeG/CjyaWdJupbfWrCD5oFfpiEk5QkjlTkDPHpXR63+zV8S/hh8PdF8T678Pbiw0nXfNGmwvAxllRApMjxhSQrb+CxycHjFS+B/i1rXhH4v2vxn1PSLHXr+HUnvbi21iESxXMjklmYHo2TkN/CcGvtfxx/wVy8EWng3QNb8EfDuPUr+8aRNb0bUbgxSaeU2YKsEZXVtxwR6c4r+e8O8tzWlUWLxLhyfCvnu+7Pw/Ns9yzjjE18TjsT7CEPggk9P7z11b7dD8qfin8MjodsfEnhSBja2zF77TUB+Ud2QY6Duv5VVs59Kns4p7drRUeNWVfOAxkV+i37fuk/CP4t/AjwX+198OvC8OjXfiG9NlqlosKo052SElwvDsjxMN46hh2xX5zeLfhd4Ti8R3a23jS1sEMu4WbLkxEgEjjtknjtXpUcTLA1nhK8+dJJxkusXtfzPq+G+Kq+SVp5Zj5uqoxjKE0rtxeyfp0ufVv7S/wAHIfhNfeHtZ0iGRdM8QeG7O/BKHEE7rtkT2BZWKnpg4rkvAWq/DfR5l1D4g+DtT12RGyunQaolpbSc8B3VWkI9dpWvuH9vbQNF+y+D9IOmxG2/4RMR+SVyNoihIH4F2/M1+emqyyWB1eO0cqLSRxb552ADjr1/GvEzbCqjmE6lJLfZrT7jDxH8PqGVVIZvl7jFVZWcJK6Un9qOj08vuOu/aY/aw8afE+x0zwzJp+n6ZpmjwmLw54W0WEpZ6epG3zGySztjuxyecYya8Nj0DRnTfqVlFcXDEmaeZm3OxPJP410FjZW0es6nIIyWN++WdixI3dMk9PasnULaCK9lRIgAG4Fe1hqEotynLmm7Xf5LySPtuGeF6GUYd1K8vaVp25pW8tFFdEj/2Q=="),
  navio: images.fromBase64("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"),
  reconv: images.fromBase64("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"),
  cancelar2: images.fromBase64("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"),
  resg: images.fromBase64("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"),
  ajudarp: images.fromBase64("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"),
  pedido: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAfACoDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDrFS4ldYbS3aWWRgkMSDJdycBR6kmvarr9gr4zweF4PEFnr2jvcyW6y3Gn3LtEYWPVS5G3ivOPg6tsfjP4QjvZEWJtfi8wyfdGMkZz74r7k+JnhXWfiB4AvPCuheIRp0t06BrkfMJI9wLI2OcMMg47Gv3bjbiXMsozCjRw0lCLV22r3Px3hPIMBmmBq1sRHmd7JXsfHvgb9lH40eOpZ5bEaNDYW100EurNfboGI4LRkD94ueMjivRL7/gnn4mi0eOfTPijZS3oTdKklm3lN/ukZP4mvXW+B3jDxctj4e8feJ7O08NacP3WheHI5IFuMcKJXLFto64B5PWofG3wh+J/gbTp9Z+AXj27V44c/wDCPatKJ4JSP7jPlkOOAAQOOlfJVeNs6xFaMYYpRf8AhXL833Pp6PCWU0aLcsO5L11+SPEbT9hPxWujXl94g8dWq3Co/wDZ0FlEcO4B5kL/AHV4xx614hdaX4ksLmSxvPDN+s0MhjlVbRyAwOCAcc8ivtL4W/FrRPE3hg6t4t8WWFtc2LtDq8F2n2Z7SUHlWVz3wfrXHa5+0B+z3JrV5IfF1o266kO5bdyD8x5B28ivXyziriCNeoqidTbZaL0PMzDhvI3Rg6b5N+ur9T5ZkjSbb5mcqwZWBwQfUEV6/wDAP46/Eez08/DrTPGt2+ry38S6DbX21rdo+rh5GBbAweOvP5eRDGeaR4wxVkYq6nKSKcMp9Qe1fpOc5PQzjDOnNLm6Nq/9I/P8ozWtleIU4t8vVXsfavw//acuJtUi8J/EiO2SeTUJ7O28R2iCPTruRFLAKzNlW46cj35rc1bxLr2qahBpWoTxaV4lhRpNKkW4LWeox5PyA9yR1GMjtmvjib4strPhBfB3jfQRepp+kyW2gJZBYIop34NxKBy7gd63NV/af8aal4Gh8EW+lRo9tFbi01iaTNzayIoDNGR0JI4Nfk8uCMwWJvSpWd7eXqvLuj9LhxbgnR/e1Lq2nf0du3R/edd+1nb/AAx8caVceN4mTRPGGmXSQ6rpFw3z3p4Ayv8AFgfMsg6gkGvDFiQqD5IHHSrOs6xrHiTVpNb8TavPf30oHmXV0+5iB0+lV8/T8q/VeHMpqZNgvYznzeXbyv1PzjPc0hmuN9rTjyrv387H/9k="),
  alianca: images.fromBase64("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"),
  ajudaal: images.fromBase64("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"),
  assist: images.fromBase64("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"),
  ajtodos: images.fromBase64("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"),
  hornb: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAcABwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDwPxRpIm1eWYySF3bHz8/QD0Fev/sG+NtY+Dn7R2heKtP8P2WqRzz/AGK8stQTdDLDKNrZHcjqPcCuQn8C+KNTtZ/GEXh+6bTYJgs155RKRljwGPbPvXU/DbTLS31SE28splEgMXkEht3bGOc1/R+XZRTzCpKE2uVp7/1+B+IV8ZWwtGM0tfI/Xm71G3b433Xwrufg74JhsYfCcOpw3L2sas0jzOhXJGAMDOOteV/Dn4l6Z8S9Ivda1b9nHwrcNaa3fWELxadG48uC4eNeWGecZ9Oa+gvgP4U8Ka18DPCl/wDEnwpbXms/8I9bx39zq1or3DFUHDswJz9TXyh+2D+0APhN8Zp/BPwY8HeG49Nt7KN7uOPT4RtumZ2YEbeu0xn8a/M6FSi686HI7x0um7NrRvfrufYUZVfZKq56PXz16HyJ4P8Aibb+CLKP4jfDGGa+8E66VGoabKgke1lx80MqN14JGOhHIr134QfEn9jnTtXHiuOy0bSrxWEnmXEoEcZ64VHPBH+7XgfibXbn4cfFLS7PwtbQQ2XiO7FtrGnPHut503AAlM8MM8MOa5f41+ENE0fxnd29pb5RZjtD4OOT7V9Nkecx4tyGnnFFOlJ2U10b7o+Wg6mS495bVtUitYt728/PzP0E+In/AAVG8EeHfB7+Hvh5dpqV1JCwj1O5uUS2gbH3jtYs3sAvPqK+B/F/xp8e+IfEd3rumajM73cxlvLq4QlrmY/ekwT8q42qq9lUVz/hzSNOYxk2q/KDgAV9h/syfsqfCP4kfCe18U+JrC7e7luZUYxXIVcKcDjbXq4PJMHGDnt382zlzjiaWXU4tx0b6H//2Q=="),
  sold: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAgACYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD4I8T+Mtf8YajHe6qSsMagQW0SbY4U7BR24r6E/wCCdX7CHif9uz4yy+HnvJ9O8L6PCJ9f1WJQWRD92NM8FmIx7Dmvk+51HVLO/aO+MkUuASkoIIGMjg1+o/8AwRC+HPxS+LX7OHjm1+Gfxo1PwHq0fiW3ez1uwsop0kPlHKSxyKRInA+UEV7Oa4ueCwEpwdnor9jxsFSWIxKjJX6nr37aX/BEn4Dat8Dzq37N+lz6H4n0DTz5eZjImqlRnEwPRz2ZcDoMV+QGo2mr6LNf6JqtjJb3VpO0Fzayrh45VbaykdiCCK/Yv9l63/bu+P3jvxlo/wASv22LoaJ4H8XNot3b+HPCdnazamURX3GTYdgOcEYP1r8r/wBv2+l039s34lWNtCLVf+EnmYxgDgnnPHGSTnPvXmZFja8qssPVnz6Xv/SOzM8PSUFVpx5TkfB3xj8X+CdNbRG06DULEv5kdnf2wkWKTpuX04z+dFcFc6hq9pEl/L5ywzMVildCFcjqATwcUV9BKMJO55CnNKx7h+zf+1H8DNR8LJ8Ff2yPhiNe8N+X5Wl+K9KQJq2iEkYZXHM0Y/utkgdBX3v+yp8Z/HH7Bfw4tdQ+DVlYfF74D3EjXkviLwbAqa1o5c7j9st87mK9z2A7HivyLsdO0p3z58hD8CNRn8q+9v8AgnV8DdY+Bvhyy/ax1/466z8NdG0mC4u/FOg3SCWTxFYKpZTDan7yNwpLD1ZTXzmcUKCouXNo38L1Tfl1T/A9nL61Rztbbqe4fsnf8FJfCuh+L/itbfs/+APEfjzxV438bS3/AId8PWGntFGsTQoonuZHwsKhsg5OeK8N/aa1v9nj4SfFK7+PX7aNt4f8bfE3VoCy/DLwdIUsbBwPkN7Mv32HAIyCccZr2Dwn+3J+zd+3PpXij9m/9ku8f4DeM/Edy8lj4ii0mKNdcULhxJLGN0BYZ6c1+d37YH7Pqfs4/GTUPAF1danfLBawuNdvWDpqbso3zwuPvxFicck+tcOW4eFTGOMk6ba26tevReh04ytKGHTj7yXXp9xyfxp+Nvi/44+MZPFXiiG0s4VHl6Zo+mwCK10+AfdijQAAADv1J5NFckz6OG/e3DsCOAB0or6+Kp048qWx89KU5u7Z/9k="),
  inat: images.fromBase64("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"),
  hTrein: images.fromBase64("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"),
  hConst: images.fromBase64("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"),
  trpop: images.fromBase64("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"),
  treinb: images.fromBase64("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"),
  obter: images.fromBase64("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"),
  usor: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAdALIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7q0+JlTzHY4J4Vuwr5K1f/grP4a0f9qkfshzfsofEqXxsb7yLbS7e3sibiPaXW4VjcAeU0Q8zcf4evpX2bp2kx2u1rqEMAuNrnp71+a3jUoP+Dl7w40DAqPC0fOOh/seXiv5h4fwGCxjxH1iHNyU3Natao/Wcxxdek4ezdrysz7M/bY/ba0f9g/4f6Z8Qdf8Agl4u8SaZfziC/wBR8PxW8h02VmRY45A8i4Ls20EZGRj0qx8Zf2xvhh+z3+zvo37Q/wAdPDWv+Hn19oYLDwjJbxz6vLdzZKWixRuUMpAJPz7R3IrA/wCCstqs37FuqHqh8UaBlccD/ia21cN/wWr/AGJvj5+0x8BfC/iz9nEm88UfD3xENbsNNSVRJdp5eCItx2mVGVGVT94ZA5IBWAwOVYqGFjXXIpzkpSv0STS8rt7mNbE4mlKo4O7SWlvvNif/AIKl2nw8+JXg/wCG3x//AGQ/iN8Pl8earDpnhPV9YSxubaWeV1VEm+zzsYHJcZUgsvcYBI9g/aY/aw+C37JPgYePvjn4tNql1c+To1hY25nvdTuDgCG3gX5pWJwOwBIyRmvz/wDgN/wVz+Bn7SPjPwt+zt/wVB/Z/Phjxd4d8SWt1petXsM9taW+sQ5WKaeIlZLV9zH726ME87R0n+O3iGX41f8ABxl4O+Fnj67judA8DaVbSeHbOZg0HnHTftolVehYzSg7v+mS/wB0V6Vbhen9ctXounGnCc5WleM1Hbkl57PsYRzGXsk4T5nJpK6s1fe6PpLx/wD8FRdZ+EvhKD4i/Gf9gz4weHPBMhV28T3FjYz/AGaNukk9tFcmSAc5+bB9q+hfg58fPhp+0T8M7P4q/BLxhZ6/4fvcNa3tpkYOOUdG+ZHU8FWAIz0ro/FngzTPHPhS+8KeJ7aG8069t3g1GzuVBjnidCrIwPUEH6V+W3/BAe+1v4a/tV/H39lS2uZbnw7oepyyWETSkpBNBeyW25fQsmMnvsFeJDAYDNcnxGJoU3TqUbO121KLdurbTX4nb7eth8XThOXNGem1mn/kfeH7Yv7YOk/sXfC3/heGv/CLxL4l0SKYLrc/hpbd201MhVllEsifIWIXK5weuBzXkmif8FlbPWfgcn7T1h+w78Xrn4eeU8r+KLW206ZIoY3KySmJbveEUq2WIAGDz3rr/wDgrlYPD/wTU+LuLhCqeHM4VgePtEP5818M/s2f8FPPhP8AAP8A4JReF/2Z28B+IdQ8aeJtC1TRtCt73SHtNMu5bm4mjEn2y42QyRr5y7trHB4OOcejkOT4bH5NGtHD+0qe05H7zXu2u5eTRz43FTpYtwc+WPLfZb9j9Ov2d/2ofg/+118JLD4xfAnxN/aGj3zsrNNAYpreZCN8M0Z5R1JGRyOhBIOa5z/god8X/h98B/2PvG3xG+IfifVNOsV0QWP2nQPLF75twRCn2fzDt83L5BPTBPavLv8Agjf+xP8AEL9ir9lZfA/xT1C1Ov67rUmr6lY21yssdjvSONIQy8MwVAWIyuTwSBmof26/hRon7efxzX9iy81eNdB8L+BrrXvEUyTgKmrXcMlrpSN6mPdNc7f9mMnivMo4DL1xNOnTm3h6cm3Lf3Ytfron3OmVfERwCk1aclttqet/sL+C/gB8P/2X/A9n+zrYgeEp9BivdLclTLOZlDvLOR96UsTv9GyOgFebft0f8FS/An7B3jfTND+KPwD8cX1nrsYGi69oSWr2V1KMeZAN8ysHXKkgjncMZ614j/wb7fHnXLbwb41/YB+LMgh8U/C3XLhtOtrhwGazaYpNGufvCOfceP4Z1xwKyv8Ag5dsoLT4afBjyGT5vHdzkqc4/dRce3NenRyOk+MpYHGpzjNyd7tNprmUrre6OeeNf9kqrS0asu+2jPd/E/8AwWL+HXwS8aaD4U/am/Zt+JPwuh8SME0jxB4m0u2lsHY4+/JazyFQNwJwrFRycDmtz9uf/gpx4R/YHTRPEnxG+C/ivX/DGuwR/YfFPhwWs1k8772EJaSZWDlF3g4wVYYJwcfNn/BdT4yfB39qj4FeBP2Q/wBnjxXpPj/4mXvji0aDRPClwl9NpyxwTxTCYxFhAd0ihlYgjDEgBc1X/wCC73w81z4T/wDBKH4VfDbX7uO4vfD2saLp15Oku7fNFp00bkHuMqea7cJkOUV6+C9pScHVlKMoOUlotpK+q+bszmljsTGFXllflSadl80z7F1j/goongj9jKD9rvWP2U/H39mSIbu68Pxx2Zv7TTjGXGoSKZ9oiI2nAbeAwJUVwnwf/wCCt5+OPwdf44/Dz9g74xa34MNxKkmtaNbaXNIrRHEmyAXglfafRcV2f7RVjFD/AMEpvE4MMav/AMKRkI+cf9AwV5t/wb1WMV9/wTC8Nr5oDp4g1QoPNxn/AEg9a85YXK6eT1sXOhdwq8iXNL4Wm++67/ei5VKzxMKanZON9uv+R7r+y5+25+zN+2/4Pv8AxL8DPHEk9/oriLXNA1S0a11KwOcDzoWOeoI3KWXjGeDXKftRft3fBb9mzxFo/wANdWi1nxR431//AJAvgjwjaC61G7Xn5yhZVjj4PzOyjAOM4NfF+labF+z3/wAHKUegfD23Sz07xzoMk3iGwtyBFKZtNeaRmUcczRLJ/vc+tL/wS81Fvjz/AMFdf2lfin47jW41jQbm50zQ1uWG6ztEv3tgsYP3QI4I14/vH1Oeutw3l9Dnxqu6MaUaijfW8nZRb7X1b7DpZhWlai/jcnG/pq3Y+jda/wCCuHgj4P8AifSvDH7XH7NnxB+FFprc3k6Z4l122tbzTmk7CSW0lk8s4xxg4zzgAmvqjSNV0zWtJh17RdShvLW+t1ntby1lDxyxsAVZWHBBBBBHUGvC/wDgpf8AA7wl8Y/2D/iT4T8Y2lvIbXwteapps0mGNveWsTTRSKexymD6qzDoTXkH/Bv/APEXxd8Sv+Ce2kWnim+a4PhzxDfaTp81w+WNqhjkjXJ7J5pQegUDtXnVcDhMZkX9oYeHJKEuScbtrXZpvXodSq1KWN9hJ8yaunt+R9p+S55ErAemTxRUps7rJwq/99UV4HJM7TMs4nuZmFy7sWXKDPevzv8A2+vgL+0V+z5/wUx8B/8ABRz4SfB3W/HPhu1sIrPxPpnh+2NxeW4WKS3kIjUFiDFIrKcY3Jg4zmv0Y0cblNyCQVH3Scg10dvEhsSxXoufy5r1spzGeV4h1FFSUouMk+qenyOXGUViIKLdrO69T4t+NHxs17/goh4e8Ofs/wDwT+AfxC07S73xZpWoeM/EvjHwrNpVnpdjaXUdzIgMwBmmYxhFVMjuTiuo/wCCn/jf9sn4Y6/8IviB+zH4I8SeIvDOieJ57v4jaB4Z2yXF7ZbYQkZi+/Jx5pAUYBUZ619VSSmPyoeSJlLHJ6c4qnqF1PbKqmQuJHOAx+5j0qo5xQpVafJRXJC/utt3clZu9l8tNLGCwzknefvO2vofmL/wUd8Naf8A8FTNB8F/Db9nT9lfxtH44XxTC2peNvE/gufSLfRtP2uJY5ridV8zkodg3cpxz19C/wCCjf8AwTT+P3hj4ufDP9v39jXS18R+Nvh3YWFp4h8OySASa5b2ibFlUk/M7Rl43TOSu3HIxX6MWNw4RQ6hldclSOjA9RT55WjtfO4IViix/wAI4J/pXRT4nr4WNKnQhanTUlyybldS0ab00fSyVjKeDjUlJyfvO2u1rbHxzqf/AAVHu9e+Gktt4B/Y0+MEvxDmsvLtvB2oeBrmFLe724Alu2URCEMQS+eR2FYX/BI7/gn74z/ZM8E+KfiT8b7y2uPiX8RdR/tDxEtvMGSxTe7i3D/xNvkZnI4zgc4yfs+8sY7uxkYMYyHwTHx/+qkt4Ior9QI1JMX3sc4A6e9eZWzaKwk8LhaSpxqNOWrbdtUr2VkmddPD8lSNSpLmcdj5P/4LAv4jsf2DPF3wt8E/DLxT4t1/xtaDTtLs/DOhzXphYSxyNJL5SnykCq3J6ngV8t/Aj9kHVP2sf+CM0v7LvxB+DXiPwz4+8ArdXGhHxPoUtm327zZp4jC0qjfHIpMT46Fuegr9Y47Z2tQGuGy67icfTisHWnEkRtWRdplw2F6gf/rrbB8Q1MsyyGGowtKM1UUrvdaWt2toxSwf1jEOpJ6NWt5HwT/wSg/bF+OUX7N8nwu/ag/Z6+JVr4g+H+hTy22tyeEbt11ixgA8uJWK5e6wQgTkyBQwJOasfsK/sufCb9tJPH3x9/a8/Zj8Wad4/wBZ8bXN3dweMbC+09YtNb5LCC3O5FlSO3jUMQCQxOeCK++vDthEtkzq5y5LuW5ySR/gK3bi1L2ibJNuI1/hzVVc9hKVeph6Psp1bNuMnprdpaLRvW1yXh3CUITnzKPdH4ufHX4S+Lv2FP8Agrvovxs/Yk/ZU+IWo+DNJt7a38cWmieFb6ezm80FbpbeUhvOBhMcmd2PNBHau/8A+C/178UP2ktP+F3gr4Gfs7fETxDc6Ndf8JBqNzZ+DrtoYYp4Y/KhZwhHnfK25OqEYPPFfq/JONOVILeMZLfM56mqrwCOSNVc7ZJPmU/l/KvQjxao4zD4mdDmnRjy3cneV1a7un3ZzPLuanOmpWjJ3226nlX7KeofDP4q/Dm0+Lfg/wCBF74J1e8Jg1O08Q+Dv7L1ETqqlxJuRXkUluH5Dc818Zf8HEejfEj4sfBDw38APhN8DPHPinXv+Egg1q7uPD/hi5urG1tljuItrSxoVEhdh8nUDk9RX6cXLgwYKcRkBRn3qhGhnDx3DbhvwB0A5xXl4DN44LOY49QcuV3UXJ/nbob1aMq2EdFuyel7Hxp8bvjjqfib/gkZeponwD+Ik2va/wCBD4Vt/Co8G3R1GHUPsXkszw7NyQbgT5pG0jGM5xXiX/BIz9ozxp+yN+xZY/Ab4pfsdfGv/hKtP1q8mtrSw+Hl2Y7uOZ96bZnCoh5IIcjGM81+pFuirp7qo5D4B9KqavcNZ20M0IG6SQLz/DnuPeuuOdYX6jUwsqF4znz/ABPR9Ftsr/MweHn7aM+ezStsfA37Gv7GPxx139tnxX/wUy/az8K2/h/X9Yt2sfBHgb7QtxLo9n5awq1w6/L5vkjbtXpvcnGQB5f8WP2Zv2i/2Bf+CjF/+3x+zj8LNT8eeBvHHmp8QfCWgpv1C1MxV5pIousg8xFmUjPzFlOAQa/SPxBK094bCQkpbt3PLsepNJbaWlu8cqTOcHOCeKVPiPGPGSqyinCUFBw15eRaJd/mdLwFH2CV7SvdPzPhj9sL9rf4s/tk/AjVf2aP2Nf2evHra542tTpmra34q8Lz6TZaJZynbO0ktwBucoWQKm77xPOAD7z+wv8AsveH/wBij9m7w78B9JvxeTaXAz6nqCptF1eSMXmlCnou44UHkKor2bXt0ModG+82cenNZF9MxfKgD5AelcuJzRTwiwlCHJTvzNXu29ld9ktlZG9HDL2ntZO8rWNL+2scYSisTfJ/e/nRXB7U6+Q//9k="),
  usop: images.fromBase64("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"),
  cancel: images.fromBase64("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"),
  xrec: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAgACADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD4I/4JzfAr9nr4+ftGWPhX9pP4pWeg6NGytbabcs0baxOThbcS42xjPUlgT0HWsn9un9kLxv8AsZ/HbUvAGvaZKdEu7h7jwzqgQ+Vd2jNlQD/eUEKR14z0Irx8qSwdDh1OVYdQR3r7d/ZS/a5+Gf7UvwoH7Dv7dV0Z45AI/BHjq6cm4sJtoVInc9MHhXPUfK3GDXHmv9q5Zj1mFOTqUbWnT6xX80e/mh4NYPG4f6tNKM7txl0b7P8AQ+Hmm2qFjGSxwFA5J9K+y/Df/BLLTrT/AIJ/3/7SPxn+I1j4I8XXFy174b0/X7wQR3NkI+IXVufNkOWUAEgbc8E45vwF8Jfhz/wT1/a7M37ZngG/8RaLp1nNdeErnT0DWt/OvMLsp+90xjOFYgkECvLf2vv2vPij+2V8TZvHfj66a20yBjHoHh2CQ/ZtNt8/Kiju2PvMeSfbArPE4nMc5xNKGXy5KKtOVTfm/upfm3tsXTpYXAUZvFR5qj0Ue3m/0PNZY24iiQs7MAqqMkk9setfUfwZ+A3wh/Zo+F8n7RP7XWhxanf3tsyeF/BM4VnmZlwryIe/OfRRz1wK8h/Z58WfDL4a69L8VfiDanVLnTDjQdAiwTPc4yJZCRhUXjr1J4HFZHxp+Nfjn4+eNZPG3j+/3ybfLsrOPiG0hB4jRew9T1JJJrux8MbmeI+qwvCivjls5f3V+r+4wws8NgqPtprmqP4V282e9fAf9sDwZ8aNGl/Zo/bCtIrzw1fzP/wjGvXzNPcaHIeI4hM5LiMDChskjoflJx4r+0p+zX4v/Zt8aPo2qZvtFu2Mmi61EuYrmI9MkcBwOo/Eda4CZIpFOce2K97+Gn7a9ho/7O2rfCD4seF18U3ltiPwuNSTzI4o2BGJCecRnlcc84zxWFXAYnKMSq2AjzQk0pQ6X/mV9tN0bwxFDMaDp4p2lFaS/Rn/2Q=="),
  ham: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAiACIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD4C0V5YLrzEuASf4lfkH1r6e/YI/4Ki/Hr9kP4k2FvrPj/AFTWfBU1yia3od65uisOcFod7Aq4HQAgetfHlnfyIQQ5GBjivur/AIIqfsRRftKfGh/jJ8QtOifwb4LkSa5ju7cPHe3JyUiw3BUbSx6j5cd69vM5YWGElKurpI8TA+3liIxpvU/W34hfslfse/tx+Ao/ib4z+DdhdTeK9Ehlt9ZnsFhv0R0DRsXXDqwyO/TI6V+Sn7XH/BFj9p/9m74ZeJPi495pGq+HtB1CWRhaXmZlsN3yzsp6YGMr1FdP/wAFHv8Agr/8RNR/bJsdF/Zv8d31p4J+HGppC1rpd49tDrU8TjzVYxn5ouGQdiOfSuW/4Kdf8FodT/bX+Eei/Bv4WeHNY8LabKvneLlnvB/pbDgQAofmjzyc9e9fNZZQzjDSg4/BLvrZf8MexjKmXV1JS+KPbqz4rDvgYvkHHTzqKwRdKoACk4HXNFfV80+x89aJu/Af4TeNf2gPirovwk8A2DT6nrV6kEICErGCeZGx0VRyT6V+sH7eXxx8K/8ABKT9gbQ/2Rfgj4gjj8b+IbEwSXlpGElVWH+k3jY5BJ+VT16GuK/4I6fs8fD79kr9nnWv+ChPxzvILOO60l30gyjc1tZKMmRfV5DgKBzgEd6/OL9rr9qrxp+2D+0Drfxy8ZzuEvblo9GsGPy2VmpxHEuOOFxk9zzXzlWUs5zT2a/hUt/N9vkexBLLsFzv457eSOLS6ZV+Z2dmJLuTyxPUk9+aZLd5OC34elZ5vXxhm49KuLdWK2Mcn2XOSQ5HXIr6ezseMnfcX7TD/eb/AL5oqE3mm5/49z/31RWeoro930nx545n/YC8XeFJvGerPpcHi6yjh01tRlNvGm2U7Vj3bQMgHAGOK+dowAoAGBgdPpRRXn5V8Nb/ABM78f8ADT9Batt/yC4v+ujUUV6T2OFbG1YWVk9jC72kRJiUkmMc8UUUUdSD/9k="),
  ir: images.fromBase64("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"),
  aprp: images.fromBase64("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"),
  aprb: images.fromBase64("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"),
  assist: images.fromBase64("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"),
  seta: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAUABIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDyf9jvw5+y/wCPfEerfDb9ou6vdOu9bhSHwv4gjudkFjPzw47MxxgtleoOM5rC/aU/Zh+Jn7LvjL/hGvHFr9o065JOja/bKTb30fUYP8L46qfwyK5P4Z/C/wAefGnxna/D34beHp9T1O8YBYol+WJe8jt0RR1JPpX2J8ffit4E/Zn/AGXR+x98YfEEHxS8XyW7bULfudBBA8tTL9/Mf8IzuI64HFfjmKxOIwmaQjRlzufxU+qX8yfS3VPf1P6bqVZUq3uO9+h8Q7WPOKKgRmVApfkDBor6M7PaSO6+Cf7VPxc/Zt0zxPpvwq1Czs28QWCR3N5NaB54MHAaJ8jYcE+o74ziuEuNQv8AVL2bU9TvZbi5uZDJc3E7lnlc8lmJ5JJooriw9OmsVUkkru133OCh/FmyPefQUUUV3nUf/9k="),
  hornp: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAASABIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwA+H/7H+u6LoaW+uEaFdXMDzaV4dtrFrrVtQcruDfZo/wDURk4y8hUAHgV53e2EF9aSabqlqro6lJ4ZE79CCO39MV9nf8E2/wBrr4QfD57j4b/FXTrDStT1Gfdb+Mbhcvebj/qrmZslSP4SSF45wesP7Wv/AATqtrTV9Z+Mvwi+J/hqLQLx5dQmsdW1JYRAzkuywuAVdSSdoOD25r98wOdxyzMp5Zj6fJStaGnutdlZPfzPwbGZO8yy+GY4Gpz1L3nr7yfd37eR8VQ6d4vtIltbL4lavFDGoSGIODsUcBckZOBxRXbnwr4BQlT8ZNPJBwSujXRH4HAyKKt8I8AyfM8PHXyl/mKPF3HUUksRLT/D/kcZ4YkkufDFhNcOZHa3TcznJPA7mp5J53zavM5iRXKRljtU+oHaiivfj/uOH/wx/I8R/wC/VfWX5n5/+PfG/jRPHOtIni/VABq1yABqEnH71v8Aaooor8kqfxH6n7JS/hx9F+h//9k="),
  sword: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAWABYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6c+Bnj7wj+1B8KrL9nP8AaR1BRrmm24Twr4sfHmZAwI2Y9TjAwfvAeuK8x8Sfsv8AxC8O/EL/AIVYfD7z6nLNttGiX93PGTxKGPAXHJJ6Y5qr8P8AwLrHiWxsbvwq6X09xceVJBCCJLN9x2M/opAzuHAx1FfVun/Gnw14agsfhX4h8eJP4nisGth4gNqjLayn7qMxPJHA/AZ56fzFmWPxGUY6osA7xk23DpF90uz7dz9awWEjGCa1ueQeKbf4K/sY6ZZ+GNN8Px+KPG12obxBdBwsdvHjPlqx5HzbcL3Aye1FcJ8QPhJ4pt/F17F4z1W2tHExL6rqcxEd07cgqerEjJ9qK7MNQwdaiqmIqOpN6uV3/Wm1hzwajKxh+G/ife/s66LZ6NoVml14l1Kygu9U1WZf3SQOA6wxDOef4mIBz09awNQ8c+HtR8URXpj1KPTJmSW6iDK0ylhuZVYnkZ6E84oor6F4TD3dbl9+Snd662at93Q58NWqRg4p6I3L79pnwr4ssI/D3xW8FXF3p9kwbRm0+cCa3TG3y2Zz84xzk85H5FFFedUwtChNwpqy7JtL8zf21V7s/9k="),
  estand: images.fromBase64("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"),
  handp: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAASABIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCj8KvhPZeGlPhT4eeHrvUtQuMyXIs7dpp527scZIX0HQDivcfhF/wT6+If7RF9d+Hvit4W1Dwz4Zjs2e5vdSsgryyYIRY1buG5LdgK9a+AHxi+FnwT8IQaj8Mb/TV0mxuZbTWtRTSg2oa1cRxK4ZpHK+TE5MhUt0WM8Z4rz/4xf8FDPjZ8W/DuoeD9Kg0/w7p91K8E0+kyvJPLGGIKiU44Yd1AyK/H4YfLcKo4jE1HKe6R+SexyvByWYY+s51HrZdX67qx8heKv2K/H3hzxRqXh7Sv2r9Be1sL+a3tnbcxaNHKqSdvPAHNFeirZacihDBHwMcxAmiuN5vrpQ/E2/12zfo9PQxNJnmnsNHE0zOJ9Ljkm3MT5j+Wfmb1PJ5PrXQQqq7AqgDIGAKKK8+v8R8ni/4z9f1PkHxr4u8Vx+MtWjj8T6gqrqc4VReyAAeY3HWiiiu9bH6FT+Beh//Z"),
  horn: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAcABwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwBn7YH7WXi/9p7x1L4p14RxkKIoEiQKsca8KFA9ql/YX+MN38IvjvoniG20ax1Hz5/sd1ZakMxTQy/K2fcA7h7gVxVj8O9a1HRZfESaPO9lbyKlxcpESkZboGI4Gferuj/Dpbi4jFrNOk5YeU1sxDA9ipHOa4qlHA0cG6EdEr/8OeZCWLniVVfV/wBWP1T+IvjiCy+Pl78Gr74P+BYbWHwlBqsNy9rGrs8k7IRkgDooOOteHfDH4x/8LN0O81zUv2c/C85tdbvrCF4LJCvlwTvGv3hnnGfTmvo/9m/4TfDvW/gv4Tu/i/4FsdS8RReF7WDUNR1i0865mZQf9Y8mWLYx1NfNf7XfxaT4SfGOfwR8EvBXh6LS7azja7jg06ABbpmctkbeu3yz+NeRhcRhoR5EuZ9z6Cph60kp35TxHw5qV18PNFX4rfDKCbUvBGrXBg1WweESPp9wAd1tOh7gEgZwGXBFei/Db4i/sqafcjxKtrpGmXQYOZLiYbIz1wqMeCPpXC6D4n1L4RfGvQbDwsIn0zxxqMGm+KdFvU8y0v4nYLuZOMSLnKuCCD+Nc1+2R8I/Bfwy+NGu+EPDVm/2O0umWFbhgzAZHGQBXm5VXjnkYc14uSuvTs/Tv18icVUllzdkml07ea9e3Q+jviT/AMFL/CXhjwwdD+HEo1G6khcR6nc3CLbRHB5JVizewAGfWvi3Xfix478S6xc6/balI0l3M0l3dXHL3UxPzSYOdoxhVXsqqKytO0DSBCjixQFM7cD3r0r4W/Cbwt4u8MHV9Ukull+0MmIZVVcAKehU+tfY4fLMHgY+8mzxq2Y4rGNWdj//2Q=="),
  wait: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAVABUDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzD9mn9kbxxrVpJ45m0y2NwFxqHiHUpxb6dpinrEsz8ZHfaCzenStbxJocdlfXvhvUZLe9jikeGR0jYwzr03KJFB2sDkZUZB6V9H/sC/FT4MXHxA07wP8AtKSS39vaIkfgyXVrvOmafJnOxoeE3sT8sjZ547ivU/2+v+Cf3xD+IHxEn+NvwH02DVk1WGM6no0UqRyLKq7fNiLEKwZQuRnIKk9DX79Qzylk2b/2di4qnSa91/Zb85dW/M/BK2SVc3yv+0MNJzqJ6pbr0XRfifkD8X/2QPF9p4j+3/Bm1tZNNu9zyWF1OUFo/HCHBypzwP4cfSivqnx34K8XfDa9j0vxjpK2l67SrLYfa42ntyj7CJUViYzkHGeoGRxRWuI4e4fxNeVWNTlTd7J6fIzw/EGe4eiqcqd2urtf8zxb9mz4ia14hhvvAmuH7SNHiQ297I/7x4yMhH9SOm7v6V9C6L+0F8dvC2hf8I34d+MfiWz09UKrZwaxKqKvoOflHsKKK9LI4wx+SRliUptbXSf5nnZ7KeX5tbDNwUt7Nq58AfHz4yfEH4t/EXUL3UPE17ZRWF3LBBDbXT7nYNh5JHyC7MQDk9MUUUV+OYzH4yeKm3Ue7P1TDYXD06EYxirWR//Z"),
  back: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAcACQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5Z8BeA/FHxZ8aWfw98C2jXd9qExWJSMrEv8UjH+FQOSa9X+K/xk8L/s5+EJv2eP2edQUzMhi8aeMISPN1CUjDwQuOREDxkHnBo+Ek03w1/Y68VfFT4fZufE+q6ouk6tcRA79IsyCSw7jf8o3Dj5j6Vx/7H/wz+HPxU+PekeE/ibrsNpp24zwxTucXsykEQk/7RyffHvX57icRTxE61eur0qG0erkle7/T5s+yp0pUY06cPin17LyOZ1j4cePtH+HFp8T9Y0SOx0u/nCadLc3Ajnujn/WJGfmYf7X+Nddq/wC054R+JHwcuPgT+01o97qZtrQnwj4jsY1kv7OVV+WFskF4uB3yK9d/ad+E3wK+IPxavZPiD+1/Hps+nk21rog0gmHTYF+7DGFbaAPbGeprz6X9nb9ljT7oahZ/twWkJiiKh5PD+5lUjk5LZH4Vz0M0wWNoQnXhPm0lFxhJOPazS7aF4nC4rC1GqLT73kvvPje78PnVGS7Q5BTGSuCcE8kdqK+qNN/Ze/Y2FtiD9uaGddxJkbRiMk8no1FfSLiHCpaQn/4BL/Ix+oVnr7v/AIEir8Ffire/BvxRNNf2j3nh7Wrc2fiDS2J2XEB/jx03r1B+tM+Mnwll+GGo2njf4e6sb3w1qkguvDuuWpyYiD/q2YfckVhjn0rk7mMTqFlORtIx2rvf2VPFeqXXxBsvgrqoivvDXiWbZqOl3ib0U5x5kfPyPjuK48wo/U3LG0/LnT2kv0a/E5sLW9uvYT/7dfZmV8VPizZfGHQbDU/FXhSVfGVqBFd+ILWZVhv4VGB5sePvgAfMMZrM8GfBrxF8RNG1TxUZbWy0LSLdnvtW1FSkJ9I1wDvYnjA74r0K1/Z/8Cy/tVf8Kgkmvzoi3mRD9oXftz93dt6fr71l/tXeK9UTxxP8GtLEen+GvDlyYtP0qxBSMn/no+SS78nk/hiuTD4yMpQwuCXLfXXWy0bt/VjprYZuEq2Id7aaHzNZXcmiebpkk4URTsEwuAVzwelFekr4L8OXZa5udOV3dssxNFfaxxCStY+ZdKpfc//Z"),
  part: images.fromBase64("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"),
  nv11: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAWADYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDyD9tr9m3wb8CfHC6n8Jri6ufCl1dSabMLuTzJbDU4FUywSN3DIySIe4J9K574s/AxLH4h+D/h98J/Dl9qF94j+HOk61JYJKJZJrqa1aecqDjjCkhR0Ar134oa5oniX9sH4r/s3+OtQS20Px1rMUdjdyn5dM1hLeL7JdD0BYmJ/VZPauI/ac8ReMvgP+0T8MvFE1m9pr3g34eeGXu7VuqzW8RSaI/Xa6n61+Q4PG49+xoylefJKSv9q8U43807p/8ABP6DUmrHjfhHwdrnjjxJaeF/B3hmbUNVvXcWtlaw7pXKozvx2wqsTnoAc1UkiWRszQjevB3KMgg8ivpnxP4S079njxX8Xfj/AOFxjTdU0eC2+GdwvAY6/F5zPGexgtmuFHuo9a+aDZXVnYQX0tjPFazlkguHhYRylfvbWPDY746V7OBzB41ucfhVrd7tXa+Wifnc6acovS2h7FZ/C79n7XP2Q/EvxU8IaH4kj8TeHdY0m0u7nVb2H7M/2kuHEUUQ4X5D98k8ivNvAi/DWHxCjfFPTtbn0byj5tv4elgjnkfKhRumBULjdk4z0xXpvw0uYT+wb8WHEyYXxd4cyd3T55+teLS3EQVd06DLDBLjnkVzYTmnHEwc27SdnfVe6no/JsuPLyyiekftW/DHwR8H/wBonxN8OfANjNDpOmyWv2JLufzZAslpDKQzkcnc7H8aK2f2+7m3j/a+8Zb51B3adkE/9Q62oq8vlVq4ClOUm24q736G1GcVTR5X418c+KPiP4tvvHPjHVXvNW1Ofzr28KKjPIFVQ2EAAOFHQdqs/Ev4o+PvjB4lj8X/ABM8STavqcenQ2S3k6IHMMQIRSVUZPJ5OSc80UV6ipUklJRV4qy8kcsYRLHiL4xfErxb4A0D4WeJfFs93oXhksNEsJI0At92f4gAzYBIG4nAOBipfEnxo+Jfiz4caF8JNf8AE7z+H/DU8suj2Bt4x5DPnJ3BdzdTgMTjNFFKeEw0bJQWl38+5rGnDsdfD+3D+07badNpFr8RLaKznZTNaR+GtOEchX7pZfIwxHYnnmuV8JfGz4l+BvFeq+MPC+u28GpazK8moTy6PazK7PIZDtjkiZIxuOcKB6UUVyQwODjGSVNLm30WvqJUoXehp/En9pb42fGG2W1+I/jGLUgtwswlbR7OOUuqFFJdIQzAKSME46egoooq4YXDUo8sIJL0RpGlTtsf/9k="),
  nv10: images.fromBase64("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"),
  tent: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAbABsDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDxP4cfDjTvA2nFpGWfUJwDd3ePvH+6voo7Cvpb9lP9i3xJ+0p4E8Z+NreF4otL0po/DshJC3GoBlcgeoCqyn3epf2Pf2FfHf7U16nie+u49J8IW90Y7zUPOVprgqeY4kGcH1LYxnvX3J8RfjF8KP2Jrf4cfBTw1pVpZadq+qpYvACMwW20hp3PcmUplj1ya/BMlyWpjpvH5m7U3tfq3sfgeRZFic8xE86z2T9nLa/Vt2XyXQ/Pb9mn9lLXf2m/E/iPwM/iq18P3Wg6eZbpNVtC6M/mFGjfkbOh9a868a/8E0G0TxXfaVZ/tIeBbeOGchYbbxOBGnAJABTjknjtX6Vftf8A7Ddr8RvC/izxr8CYIbHxP4ktbb7fbpP5MN95UokJyOA7BcZ6HjPrX5k6xp8/hvVrnw/rmnm3vLK4eG6gJU7JFJDDKkg8jsaWYYeXDajSVO/Nd819GumhviqmO8P3GlhoyTnf31JpSV7rTb5n3l/wSs+Nnwi+Hf7OGvXPjn4jaPpgXXpblUu9QRHePylO5VJy2fYc18q/tcfHy9/aW+N2qfENHkTTVP2XQoWODHbITtfHYsfmP1r5o/Z1vru70zUtNuZjJBZ3KrbRuM+WDngd8e1eooBtBA7VwZ5mmKp4aGWrSMOvc8vjLMsfl1OOQ3XJR6q932v6H6XfsP8A7b/w6+IXwLtfDfxQ8dafpXifQbX7JfLql4kJu0UYSZNxAbK4BxzkH1Ffmz4yuLS68YavcxzJIsmqXDLIrghgZWIIPfIqlJFFJl3QEhTg4r5X8U+KfEd74kvri41u5LG6cfLMVAAOAABgDgCu2jiMTxVhYUaj5fZde56+UUcd4i4WGGqzVP2C+Ldy6H//2Q=="),
  dig4: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAbABEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD8tdG0nVvEOsWugaDpk95fX10lvZ2ltGXkmldtqoqjksSQABX3H+1//wAEx/ht+yX/AME2PD3xs1zUH1H4k3/i6Gz1y5tNRL2lmrpP5lkEU7WeJotrP13hx0Arpf8Agkv+wJ8RfFXwM8Qftm/D+98NP4zYT6V8MY9e1AJb6Xc58qfUpQFciWNS3lIR975j/DX0z8dv+CdHx+8a/wDBJzwr+y5f+OvDMni3QPEb6zrer32sSmznXzbyR2ExjLO584HlRkg+lfN5pnsIZlTowqKMYzSl56a/JHfgcqm8HOc4NylFuPl/wT8U/n/vmitH+xJP+grY/wDfx/8A4iivrPrFL+b+vuPnvYVP5SG01vXLG1FlZ61dww53eTFcuqZPU4Bxnivq/wCKn7fnw98Zf8EufA/7FOjWPiJfFug679u1PVJQi2hiEt0wRX8zexImT+HHB54FfJWMimnsc85qK+Aw2KnCU1rF8y9dte5dPF1qUZKL+JWfp5DPKk/uD8xRUvP94/nRXbby/Mw559/wX+R//9k="),
  mob: images.fromBase64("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"),
  col: images.fromBase64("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"),
  bus: images.fromBase64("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"),
  plus: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAmACYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD88bZLaVMG3YuSQ28YA+lUJoDa3oRztBY4LGtCzu/3Bmi4YtjGep9KytTu7y7mLSfLgkYx0r35yaWm543KuU6Wy8PeJZtJOt23hzUZLBQTJfQ2UjQgDqd4GMDvzWXc2v2q4xaOV5++e9foF+zb8TGsf+CGXj/MuZtO1G+0tVzyfOkt8f8Ao5q/PSbVzZXIMKb1HRR2PPevmshzuvmlfF05w5fY1HBO972Sd9tNz1sxyungaVCUZ83tI82213YsJbSs7p9maXDnk0UDxBbyDLl0P93mivoednlWXY2/hRpnhPV/F+h2vje6NpotxrNtFq1x5uzy7dplEjZ/hwuTmvsT4h/s5/8ABFq1nJ039rDxJaMxOF04teKfri2P86+JFt2itkVpCenGOPrUcjRxnYo5B5HpXz2b5PisyxMKtPF1KSirWg1Z+bumetl2Oo4OhKFShGd3vK+n3M/S3wB8Nv2FNO/4Jw+PPCfhv9pHxFN8PLjxdDJrPiOTQZBcWlz+5xEsflgsp2p823vXjngf9nn/AIIuX862etftieLLlhgmO9tzZpz6k2o/nXTfAP4fzaj/AMENviXfhf3l5r91qMWQfuQPaj/2m9fnn5jSyblQEE9un5V8Lw5ktfMa+PhTx1WDhWabi46uy1emr/yPps2zGlgqeFnPDQlzU01e+iu9Fr0PRf2iPDHwh8M/HrxN4a+AOu/2p4QtLtF0O+e587zojFGSd+Bn5i3aiuJ0iaS2EiyR4bcMYHaiv1HC0ZYfDQpSk5OKSu93Zbv1Phq1WNWrKaSjd7LZF+4vZHmSHccDrVK8ugjuUXls5Joorcm7Oz0L9pb9obwz8Hbr4HeH/i7qdr4QuoJornQIxH5EiykmQHK5+Yk9682CyRSDEmSOmaKKyw+Fw2HcpUoKLk7uytd92aVa1Wsoqcm7Kyv0RetBLEWeN8gngNRRRVybuYuKP//Z"),
  tentp: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAASABIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCn+zZ+zj4y/aM+I9r8PfBmmslt5gk1fUgmIrGAt87sf7x5CjqSfrj6N/aF/Yf+Hnwq+NFh8T7nw7d6p8KJ9Mnk1uPR5SJbOWC0fOGQjAd41YHONxINelfDv44fDn9l3/gnNofjjQLXSbTxFq2hItpa2kaLLe6g6lRK4HLbfvMT6ds1k/8ABMP9pTRfHngTV/2ePi5q9tc3MBmuNPTVCpW+tZSTNEd/D7XYnHo3tX4lgsuyih7PC1p81aoufmetmtk/U/EsvybIKCp4LE1FPEVl7RydrKW6i79Hre58l3mofsUPeSvZ/Dr4jCEyMYgfEtoCFzxx5B7e5orn/irDoenfFDxJp2k6NpcNrBr95HbRQooRI1ncKq4PQAACivHljs3jJpVI/j/mfNTxGNjNx5oaf3WcF4KmmuPDdjLPKzsLdcM7ZPb1rTuiUVXQ4YMMEdRzRRXiYz/kaP1f5ni5n/yOqnr/AJnm+s6xq0esXaJqlyqrcyAATsABuPvRRRX10fhR9VH4Uf/Z")
};
var CONF = { ourorica: 0.7, resgusar: 0.78, pIr: 0.78, pExpl: 0.78, pPatr: 0.78, confrec: 0.8, resgtudo: 0.8, interromper: 0.85, confirmarint: 0.85, expedicao: 0.85, aba_alimento: 0.88, aba_madeira: 0.88, aba_pedra: 0.88, aba_ouro: 0.88, xflag: 0.9, comprar: 0.85, xjan: 0.88, backd: 0.85, voltac: 0.85, tentar: 0.85, num1: 0.85, chev: 0.85, barra: 0.7, volta1: 0.85, heroi: 0.85, auto: 0.75, tribos: 0.8, tent: 0.8, tentp: 0.85, plus: 0.85, dig4: 0.85, horn: 0.78, bussola: 0.6, missoes: 0.85, mao: 0.85, ajudar: 0.85, pergam: 0.85, atrib: 0.85, abandon: 0.85, despacho: 0.82, autosel: 0.85, atribb: 0.85, xdesp: 0.85, balao: 0.85, balaook: 0.85, pular: 0.82, acalmar: 0.85, maook: 0.85, irbal: 0.85, semener: 0.8, pergok: 0.85, ecoener: 0.85, volta: 0.88, navio: 0.85, reconv: 0.85, cancelar2: 0.85, resg: 0.86, ajudarp: 0.88, pedido: 0.88, alianca: 0.85, ajudaal: 0.85, assist: 0.85, ajtodos: 0.85, hornb: 0.8, sold: 0.85, inat: 0.8, hTrein: 0.82, hConst: 0.85, trpop: 0.85, treinb: 0.85, obter: 0.85, usor: 0.85, usop: 0.85, cancel: 0.85, xrec: 0.85, ham: 0.85, ir: 0.85, aprp: 0.85, aprb: 0.85, assist: 0.85, seta: 0.85, hornp: 0.85, handp: 0.85, sword: 0.8, estand: 0.8, wait: 0.85, back: 0.8, part: 0.85 };
// Posições na escala de trabalho (1440 x 900)
var TRIBOS = [173, 799];
var BARRA_Y = 749;
var LANCEIROS = [277, 294];
// Centro dos cards das tropas (tela de escolher tropa), na escala 1440 x 900
var TROPA = { 1: [184, 714], 2: [476, 714], 3: [767, 714] };
var CARD_PASSO = 291.5;          // distância entre um card de tropa e o próximo
var ICONE = [116, -94];          // posição do ícone de estado em relação ao centro do card
var ABA = { alimento: [443, 774], madeira: [713, 774], pedra: [982, 774], ouro: [1252, 774] };
var FECHAR_TROPAS = [1378, 386]; // X da tela de escolher tropa
var ARCO = { cx: 60.9, cy: 47.5, r: 43.6, de: 40, ate: 138 };

// O aviso do Android (toast) mostra só 2 linhas (~60 letras): na tela vai um RESUMO.
// A mensagem inteira continua no Registro do app.
var RESUMOS = [
  [/acima do limite de (\d+) km.*?a (\d+) km/i, function (m) { return "Comício a " + m[2] + " km: acima do limite (" + m[1] + " km)"; }],
  [/^(Erro: )?comício .*? a (\d+) km, acima do limite de (\d+) km.*/i, function (m) { return "Comício a " + m[2] + " km: acima do limite (" + m[3] + " km)"; }],
  [/já está num comício/i, function () { return "Comícios: tropa 1 já está num comício"; }],
  [/nenhum comício de ataque esperando/i, function () { return "Comícios: nenhum esperando"; }],
  [/nenhum comício com nível (\d+)/i, function (m) { return "Comícios: nenhum Nv." + m[1] + "+ / Estandarte"; }],
  [/não apareceu PARTICIPAR/i, function () { return "Comícios: tropa 1 já deve estar lá"; }],
  [/tropa 1 foi para o comício (.*)/i, function (m) { return "Comício: tropa 1 foi (" + m[1] + ")"; }],
  [/canto mostra o navio/i, function (m) { return "Filas ocupadas (navio no canto)"; }],
  [/reconvocar a tropa/i, function () { return "Janela de reconvocar tropa: cancelei"; }],
  [/nenhum construtor livre/i, function () { return "Construção: construtores ocupados"; }],
  [/primeiro a construção/i, function () { return "Treino: primeiro a construção"; }],
  [/nenhuma fila de treino livre/i, function () { return "Treino: filas ocupadas"; }],
  [/^(\w+): aguardando recursos/i, function (m) { return m[1] + ": esperando recursos"; }],
  [/energia baixa \(mínimo (\d+)%\)/i, function (m) { return "Tribos: energia abaixo de " + m[1] + "%"; }],
  [/sem energia \(espero ter (\d+)\)/i, function (m) { return "Exploração: sem energia (espera " + m[1] + ")"; }],
  [/^Exploração: OK: fiz (\d+)/i, function (m) { return "Exploração: fiz " + m[1] + " missão(ões)"; }],
  [/Energia insuficiente/i, function () { return "Exploração: energia insuficiente"; }],
  [/^(\w[\wçãõ ]*): falhou: (.*)/i, function (m) { return m[1] + " falhou: " + m[2].replace(/\s*\(.*?\)/g, ""); }]
];
function resumir(m) {
  m = String(m);
  for (var i = 0; i < RESUMOS.length; i++) {
    var r = RESUMOS[i][0].exec(m);
    if (r) { m = RESUMOS[i][1](r); break; }
  }
  if (m.length > 60) m = m.replace(/\s*\([^)]*\)/g, "");   // tira as explicações entre parênteses
  if (m.length > 60) m = m.substring(0, 58) + "…";
  return m;
}
// O que o bot está fazendo agora: vai junto com cada print de erro / tela desconhecida
var TAREFA = "começando", PASSOS = [];
function anotaPasso(m) { PASSOS.push(String(m)); if (PASSOS.length > 6) PASSOS.shift(); }
function log(m) { anotaPasso(m); console.log(m); toast(resumir(m)); status(resumir(m)); }
function parar() { if (!rodando) throw "parado pelo usuário"; }
// PARAR na hora: dentro da linha do bot, qualquer espera, print, toque ou arrastada já interrompe
function pararAgora() {
  if (rodando) return;
  try { if (botThread && java.lang.Thread.currentThread().equals(botThread)) throw "parado pelo usuário"; }
  catch (e) { if (e === "parado pelo usuário") throw e; }
}
var _sleepOrig = sleep;
sleep = function (ms) {
  var fim = Date.now() + ms;
  while (true) { pararAgora(); var f = fim - Date.now(); if (f <= 0) return; _sleepOrig(Math.min(250, f)); }
};
var _swipeOrig = swipe;
swipe = function (a, b, c, d, e) { pararAgora(); return _swipeOrig(a, b, c, d, e); };
// sleep que respeita o botão PARAR
function dorme(ms) {
  var fim = Date.now() + ms;
  while (Date.now() < fim) { parar(); sleep(Math.min(300, fim - Date.now())); }
}

// ---------------- REGISTRO DE ERROS ----------------
function agora() {
  var d = new Date();
  function z(n) { return (n < 10 ? "0" : "") + n; }
  return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "_" +
    z(d.getHours()) + "-" + z(d.getMinutes()) + "-" + z(d.getSeconds());
}
function registrarErro(msg) {
  if (!CFG.prints) { console.log("(print não salvo: a opção de prints está desligada)"); return; }
  try {
    files.ensureDir(PASTA);
    var ts = agora(), foto = "";
    try {
      var img = tela();
      foto = "erro_" + ts + ".jpg";
      images.save(img, PASTA + foto, "jpg", 80);
      img.recycle();
    } catch (e) { foto = "(sem print: " + e + ")"; }
    files.append(PASTA + "erros.txt", ts + " | tarefa: " + TAREFA + " | " + msg + " | " + foto + "\n");
    console.log("Print do erro: " + foto);   // aparece no Registro, para saber o nome do arquivo
    // guarda só os 50 prints mais recentes
    var lista = files.listDir(PASTA, function (n) { return n.indexOf("erro_") == 0; });
    lista.sort();
    for (var i = 0; i < lista.length - 50; i++) files.remove(PASTA + lista[i]);
  } catch (e) { console.log("Não consegui salvar o erro: " + e); }
}

// ---------------- TELAS DESCONHECIDAS ----------------
// Quando o bot cai numa tela que não sabe sair, guarda o print numerado numa pasta própria
// (Download/aoe_bot/telas) e anota em telas.txt: número, hora, tarefa, últimos passos e o motivo.
// Depois você manda o print e a gente decide qual botão ele deve tocar naquela tela.
var PASTA_TELAS = PASTA + "telas/";
var telaUltima = {};   // evita salvar a mesma tela várias vezes seguidas
function telaDesconhecida(motivo) {
  try {
    // Se o que está na frente não é o jogo (ex.: você abriu o Registro), não é tela do jogo: não salva
    var pk = ""; try { pk = String(currentPackage() || ""); } catch (e) {}
    if (pk && pk.indexOf("aoemobile") < 0) { console.log("(tela desconhecida ignorada: o jogo não está na frente, está " + pk + ")"); return; }
    var chave = TAREFA + "|" + motivo;
    if (telaUltima[chave] && Date.now() - telaUltima[chave] < 10 * 60000) return;
    telaUltima[chave] = Date.now();
    files.ensureDir(PASTA_TELAS);
    var n = (store.get("telaNum", 0) || 0) + 1;
    store.put("telaNum", n);
    var num = ("00" + n).slice(-3), ts = agora(), foto = "tela_" + num + "_" + ts + ".jpg";
    try { var img = tela(); images.save(img, PASTA_TELAS + foto, "jpg", 85); img.recycle(); }
    catch (e) { foto = "(sem print: " + e + ")"; }
    var txt = "Tela nº " + num + "  (" + ts.replace("_", " ") + ")\n" +
      "  Tarefa: " + TAREFA + "\n" +
      "  Motivo: " + motivo + "\n" +
      "  Últimos passos: " + (PASSOS.length ? PASSOS.join("  →  ") : "-") + "\n" +
      "  Print: " + foto + "\n\n";
    files.append(PASTA_TELAS + "telas.txt", txt);
    log("Tela desconhecida nº " + num + " (" + TAREFA + "): print salvo em aoe_bot/telas");
    // guarda as 100 mais recentes
    var lista = files.listDir(PASTA_TELAS, function (x) { return x.indexOf("tela_") == 0; });
    lista.sort();
    for (var i = 0; i < lista.length - 100; i++) files.remove(PASTA_TELAS + lista[i]);
  } catch (e) { console.log("Não consegui salvar a tela desconhecida: " + e); }
}

function espera(a, b) { dorme(random(a, b)); }

// Tamanho da tela deitada (ex.: 2880 x 1800). Os toques usam essa escala.
var LARGURA = Math.max(device.width, device.height) || 2880;
var fator = LARGURA / 1440;

// Pega a tela e devolve só o jogo, em 1440 x 900.
// No seu tablet a captura vem EM PÉ (1800 x 2880) com o jogo deitado no meio
// e faixas pretas em cima e embaixo, então recortamos o meio.
// Descobre onde o jogo está dentro da captura em pé (pula as faixas pretas)
var AREA = null;
function linhaPreta(img, y, w) {
  var xs = [0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9];
  for (var i = 0; i < xs.length; i++) {
    var c = images.pixel(img, Math.floor(w * xs[i]), y);
    if (colors.red(c) + colors.green(c) + colors.blue(c) > 40) return false;
  }
  return true;
}
function acharArea(img) {
  var w = img.getWidth(), h = img.getHeight(), top = 0, bot = h - 1;
  while (top < h - 1 && linhaPreta(img, top, w)) top += 2;
  while (bot > top && linhaPreta(img, bot, w)) bot -= 2;
  var gh = bot - top + 1;
  if (gh < w / 2) { gh = Math.round(w / 1.6); top = Math.round((h - gh) / 2); } // segurança
  AREA = { y: top, h: Math.min(gh, h - top) };
  console.log("Área do jogo na captura: y=" + AREA.y + " altura=" + AREA.h + " (largura " + w + ")");
}
var proxAvisoPreta = 0;   // controla o aviso de "captura preta" (sem imagem)
// true quando TODOS os pontos amostrados estão quase pretos = a captura veio sem imagem
function telaEscura(img) {
  var w = img.getWidth(), h = img.getHeight(), fr = [0.2, 0.5, 0.8];
  for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
    var c = px(img, Math.round(fr[i] * w), Math.round(fr[j] * h));
    if (colors.red(c) + colors.green(c) + colors.blue(c) > 45) return false;   // achei pixel com cor: tem imagem
  }
  return true;
}
// Liga a tela do tablet se estiver apagada (senão a captura vem preta e o bot fica parado).
function acordarTela() {
  try {
    var off = false;
    try { off = (device.isScreenOn && !device.isScreenOn()); } catch (e) {}
    try { device.wakeUpIfNeeded(); } catch (e) { device.wakeUp(); }
    if (off) { log("Tela apagada: liguei a tela do tablet"); dorme(1200); }
  } catch (e) {}
}
// captureScreen() às vezes volta nula (trocando de app, abrindo o jogo): tenta de novo
function capturarTela() {
  for (var i = 0; i < 12; i++) {
    pararAgora();
    var im = null;
    try { im = captureScreen(); } catch (e) { im = null; }
    if (im) { try { if (im.getWidth() > 0 && im.getHeight() > 0) return im; } catch (e) {} }
    if (i == 5) { try { capturaOk = requestScreenCapture(true); AREA = null; } catch (e) {} }   // reativa a projeção
    dorme(300);
  }
  throw "a captura não devolveu imagem (tentei várias vezes)";
}
function tela() {
  pararAgora();
  var img = capturarTela();
  var w = img.getWidth(), h = img.getHeight(), src = img, corte = null;
  if (h > w) {
    if (!AREA) acharArea(img);
    corte = images.clip(img, 0, AREA.y, w, AREA.h);
    src = corte;
  }
  var p = images.resize(src, [1440, 900]);
  if (corte) corte.recycle();
  // Captura sem imagem (tela toda preta): avisa claramente no log, em vez de ficar parado em silêncio
  if (telaEscura(p)) {
    try { acordarTela(); } catch (e) {}   // tela preta pode ser o tablet apagado: liga
    if (Date.now() >= proxAvisoPreta) {
      var primeira = (proxAvisoPreta === 0);
      proxAvisoPreta = Date.now() + 120000;
      log("ERRO: a captura de tela está PRETA (o bot não está recebendo imagem). Pare o bot e inicie de novo aceitando o pedido de captura (\"Iniciar agora\") e confira a Acessibilidade.");
      if (primeira) { try { capturaOk = requestScreenCapture(true); } catch (e) {} }   // tenta reativar a projeção uma vez
    }
  } else if (proxAvisoPreta) { proxAvisoPreta = 0; log("Captura de tela voltou ao normal."); }
  return p;
}
function real(p) { return [p[0] * fator, p[1] * fator]; }
// Toca com uma pequena variação de posição
function toca(p) {
  pararAgora();
  // Nunca toca fora do jogo (ex.: você abriu o Registro): o loop pausa e espera voltar
  if (!noJogo()) { console.log("(toque cancelado: o jogo não está na frente)"); return; }
  if (!auto.service) throw "a Acessibilidade do AutoX está desligada (sem ela o bot não consegue tocar)";
  click(p[0] + random(-10, 10), p[1] + random(-7, 7)); }
// No AutoX deste tablet, images.pixel() em imagens redimensionadas lê com X e Y
// trocados. Detectamos isso uma vez e corrigimos aqui.
var PIXEL_TROCADO = null;
function px(img, x, y) {
  if (PIXEL_TROCADO === null) {
    try { images.pixel(img, img.getWidth() - 1, 5); PIXEL_TROCADO = false; }
    catch (e) { PIXEL_TROCADO = true; }
    console.log("Leitura de pixel trocada: " + PIXEL_TROCADO);
  }
  return PIXEL_TROCADO ? images.pixel(img, y, x) : images.pixel(img, x, y);
}
function verde(c) { return colors.green(c) > 120 && colors.red(c) < 100 && colors.blue(c) < 100; }

function acha(nome) {
  var img = tela();
  var p = images.findImage(img, T[nome], { threshold: CONF[nome] || CONFIANCA });
  img.recycle();
  if (!p) return null;
  return real([p.x + T[nome].getWidth() / 2, p.y + T[nome].getHeight() / 2]);
}
// Procura só dentro de uma região [x, y, w, h] (escala 1440 x 900). Devolve o centro na escala de trabalho.
function achaEmImg(img, nome, reg) {
  var o = { threshold: CONF[nome] || CONFIANCA };
  if (reg) o.region = [Math.max(0, reg[0]), Math.max(0, reg[1]), reg[2], reg[3]];
  var p = images.findImage(img, T[nome], o);
  if (!p) return null;
  return [p.x + T[nome].getWidth() / 2, p.y + T[nome].getHeight() / 2];
}
// Qualquer X de fechar janela que eu conheço (despacho, ofertas/eventos, X dourado de promoção)
function achaX(img) {
  return achaEmImg(img, "xdesp") || achaEmImg(img, "xjan") || achaEmImg(img, "xflag");
}
// Setinha de voltar: a normal ou a da tela "Detalhes da tropa" (comício)
function achaVoltar() { return acha("back") || acha("backd"); }
function esperaVoltar(seg) {
  for (var i = 0; i < seg * 2; i++) { var p = achaVoltar(); if (p) return p; sleep(500); }
  return null;
}
function esperaAchar(nome, seg) {
  for (var i = 0; i < seg * 2; i++) {
    var p = acha(nome);
    if (p) return p;
    sleep(500);
  }
  return null;
}

// Energia: % do arco verde embaixo do perfil (0 a 1).
// Para não depender de posição exata, ele procura o arco numa área em volta
// do perfil (deslocando o círculo alguns pixels) e usa a posição que bate melhor.
var ARCO_ACHADO = null;
// Lê 3 vezes (com intervalo) e fica com o maior valor, para não errar por
// causa de alguma animação/janela passando por cima naquele instante.
function energia(menor) {
  var v = [];
  for (var i = 0; i < 3; i++) {
    var img = tela();
    v.push(energiaDe(img));
    img.recycle();
    if (i < 2) sleep(700);
  }
  console.log("Leituras de energia: " + v.map(function (e) { return Math.round(e * 100) + "%"; }).join(", "));
  return menor ? Math.min.apply(null, v) : Math.max.apply(null, v);   // exploração usa a menor (mais seguro)
}
function energiaDe(img) {
  // Arco verde em volta da foto do perfil: centro (64, 47), raio ~44.
  // Começa embaixo à esquerda (ângulo 143°, ao lado do frasco) e vai até embaixo à direita (40°).
  // Conta só o verde CONTÍNUO a partir do começo: assim um selo verde do mapa perto do perfil não engana.
  // O começo do arco (0%) fica escondido atrás do frasco, em ~151°; a parte visível começa em ~143°.
  // Calibrado com o perfil do jogo: 8/100 de energia = verde só até ~140°.
  var CX = 64, CY = 47, A0 = 143, ORIGEM = 151.4, A1 = 40, RS = [41, 43, 45, 47];
  function temVerde(a) {
    var r = a * Math.PI / 180;
    for (var i = 0; i < RS.length; i++)
      if (verde(px(img, Math.round(CX + RS[i] * Math.cos(r)), Math.round(CY + RS[i] * Math.sin(r))))) return true;
    return false;
  }
  var ultimo = null, falhas = 0;
  for (var a = A0; a >= A1; a--) {
    if (temVerde(a)) { ultimo = a; falhas = 0; }
    else {
      falhas++;
      if (ultimo === null && a < A0 - 6) break;   // não começa verde: energia ~0
      if (ultimo !== null && falhas >= 4) break;  // acabou o verde
    }
  }
  if (ultimo === null) return 0;   // nada visível: menos de ~5 de energia
  return Math.min(1, (ORIGEM - ultimo) / (ORIGEM - A1));
}

// Lanceiros marcado? (procura o "check" verde no quadradinho)
function lanceiroMarcado() {
  var img = tela(), n = 0;
  for (var y = 282; y < 306; y++)
    for (var x = 265; x < 292; x++)
      if (verde(px(img, x, y))) n++;
  img.recycle();
  return n >= 15;
}

// "Modo de economia de energia" do jogo (aparece quando fica muito tempo sem toque): sai tocando na faixa escura
function sairEconomia() {
  var img = tela(), e = achaEmImg(img, "ecoener", [150, 230, 500, 120]);
  img.recycle();
  if (!e) return false;
  log("Jogo no modo de economia de energia: saindo");
  toca(real([Math.max(60, e[0] - 250), e[1]]));   // na faixa escura, bem à esquerda do raio (longe do "Ir para Configurações")
  espera(1500, 2200);
  return true;
}
// Janelas que podem ficar por cima e travar o bot: sai delas sem confirmar nada
function fecharJanelas() {
  sairEconomia();
  var img = tela(), r = achaEmImg(img, "reconv"), c = r ? achaEmImg(img, "cancelar2") : null;
  var tn = achaEmImg(img, "tentar", [400, 500, 640, 260]);
  var xj = achaEmImg(img, "xjan", [900, 0, 540, 400]) || achaEmImg(img, "xflag", [900, 0, 540, 400]);   // X de oferta/evento
  img.recycle();
  if (xj && acha("usor")) xj = null;   // é a tela RECURSOS (Uso rápido) de uma tarefa: não fecha aqui
  if (xj) { log("Fechei uma janela de oferta/evento (X)"); toca(real(xj)); espera(1200, 1700); return; }

  // "Falhou ao conectar com o servidor" (jogo acabou de abrir ou caiu a internet): TENTAR DE NOVO
  if (tn) {
    log("Erro de conexão do jogo: toquei em TENTAR DE NOVO");
    toca(real(tn));
    espera(8000, 10000);
    return;
  }
  if (r) {
    log("Janela 'Parar de coletar e reconvocar a tropa?': toquei em CANCELAR");
    if (c) toca(real(c)); else voltarTela();
    espera(1200, 1800);
  }
}
function irProMapa() {
  fecharJanelas();
  var lupa = esperaAchar("lupa", 3);
  if (lupa) return lupa;
  // Ficou preso numa tela com a setinha de voltar (Aliança, Missões...): volta até a tela principal
  if (sairDasTelas()) { lupa = acha("lupa"); if (lupa) return lupa; }
  var mapa = esperaAchar("mapa", 5);
  if (!mapa) {
    log("Não achei nem a lupa nem o botão do mapa");
    telaDesconhecida("não achei a lupa nem o botão do mapa (não sei sair desta tela)");
    return null;
  }
  log("Indo para o mapa");
  toca(mapa);
  espera(3000, 4000);
  var l2 = esperaAchar("lupa", 10);
  if (!l2) telaDesconhecida("toquei no mapa mas a lupa não apareceu");
  return l2;
}


function cacadaTribos() {
  if (Date.now() < tropa1LivreEm) return "tropa 1 está num comício, tribos depois";
  console.log("Procurando a lupa...");
  var lupa = irProMapa();
  console.log("Lupa: " + (lupa ? "achei" : "não achei"));
  if (!lupa) return "falhou: sem lupa";

  console.log("Procurando o Auto...");
  if (acha("auto")) return "já está fazendo as missões (Auto.)";

  var e = energia();
  log("Energia: " + Math.round(e * 100) + "%");
  if (e < CFG.energiaMin / 100) return "energia baixa (mínimo " + CFG.energiaMin + "%), esperando";
  fecharLista();   // a lista de comícios fica aberta para vigiar; fecha antes de usar a busca

  var ab = abrirBusca(lupa);
  if (ab) return ab;
  // Com a barra no começo, Tribos é sempre o primeiro card
  toca(real(TRIBOS));
  espera(1000, 1800);
  if (!esperaAchar("bca", 5)) return "falhou: não abriu a aba Tribos";

  // Lanceiros
  if (!lanceiroMarcado()) {
    log("Marcando Lanceiros");
    toca(real(LANCEIROS));
    espera(800, 1400);
    if (!lanceiroMarcado()) return "falhou: não consegui marcar Lanceiros";
  }

  // Batalha de campo automática
  var bca = esperaAchar("bca", 6);
  if (!bca) { return "falhou: não achei 'Batalha de Campo Automática'"; }
  toca(bca);
  espera(1500, 2500);

  // Tropa 1 (sempre o primeiro card, seja qual for o herói nele)
  if (!esperaAchar("ba", 6)) return "falhou: o painel da Batalha Automática não abriu";
  log("Selecionando a tropa 1");
  // A lista de cards pode ter ficado rolada (o farm rola para ver as tropas 4 e 5):
  // volta para o começo antes de tocar na tropa 1, senão toca na 3
  cardsNoComeco();
  toca(real(TROPA[1]));
  espera(800, 1400);

  // Tropa 1 fora (num comício/expedição): o botão fica cinza e não adianta tocar.
  // Sai do painel (voltar do Android) e deixa as tribos para depois — não conta como falha.
  if (acha("expedicao")) {
    log("Tribos: a tropa 1 está em expedição, deixo para depois");
    tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + 5 * 60000);
    sairPainel();
    return "tropa 1 em expedição, tribos depois";
  }

  // Batalha automática
  var ba = esperaAchar("ba", 6);
  if (!ba) { return "falhou: botão 'Batalha Automática' não apareceu"; }
  log("Iniciando Batalha Automática!");
  toca(ba);
  espera(3000, 4000);

  // Confere se apareceu o "Auto."
  if (esperaAchar("auto", 15)) return "OK: missões iniciadas (Auto. apareceu)";
  return "falhou: tocou em Batalha Automática, mas o 'Auto.' não apareceu";
}



// ---------------- BUSCA (compartilhado entre tribos e farm) ----------------
// Abre a busca pela lupa e deixa a barra de baixo no começo (Tribos visível).
// Devolve null se deu certo, ou o texto do erro.
function abrirBusca(lupa) {
  log("Abrindo a busca");
  toca(lupa);
  espera(1500, 2500);
  // A lupa some quando o painel abre. Se não abriu, tenta mais uma vez.
  var lupa2 = acha("lupa");
  if (lupa2) {
    log("A busca não abriu, tocando na lupa de novo");
    toca(lupa2);
    espera(1800, 2600);
    if (acha("lupa")) return "falhou: o painel da busca não abriu (o toque não funcionou?)";
  }
  // Se Tribos não aparece, a barra está rolada: arrasta para voltar ao começo.
  var tribos = esperaAchar("tribos", 2);
  for (var k = 0; !tribos && k < 3; k++) {
    log("Rolando a barra de baixo para o começo");
    var yb = BARRA_Y * fator;
    swipe(300 * fator, yb + random(-5, 5), 1300 * fator, yb + random(-5, 5), random(450, 650));
    espera(1200, 1800);
    tribos = acha("tribos");
  }
  return null;
}

// ---------------- FARM ----------------
// Monta a lista tropa -> recurso. Ex.: madeira 3, pedra 1 => {2:madeira, 3:madeira, 4:madeira, 5:pedra}
function divisaoTropas() {
  var d = {}, t = 2;
  ["alimento", "madeira", "pedra", "ouro"].forEach(function (r) {
    for (var i = 0; i < CFG[r] && t <= 5; i++) d[t++] = r;
  });
  return d;
}

// Olha a coluna de heróis da direita na tela principal: tem barraquinha ou "+"?
// Conta quantos ícones de um tipo aparecem na coluna da direita (de cima para baixo)
function contaNaColuna(img, nome) {
  // Varre a coluna em faixas (cada herói fica ~95 px abaixo do outro) e conta cada ícone uma vez só.
  // (Antes pegava só o melhor da coluna inteira e pulava os que ficavam acima dele.)
  var ys = [];
  for (var y = 90; y < 700; y += 45) {
    var p = achaEmImg(img, nome, [1200, y, 240, 75]);
    if (p && !ys.some(function (v) { return Math.abs(v - p[1]) < 30; })) ys.push(p[1]);
  }
  return ys.length;
}
// ---- Coluna de heróis da direita, linha por linha (até 5 heróis fora do castelo) ----
// Cada linha tem a barrinha cinza embaixo do rosto. Herói no castelo NÃO aparece na coluna.
// Devolve as linhas com: t1 (é o herói da tropa 1?), e o ícone: mao, tenda, volta, horn.
var imgsHerois = {};
function imgHeroi(n) {
  if (!imgsHerois[n] && HEROIS[n]) imgsHerois[n] = images.fromBase64(HEROIS[n]);
  return imgsHerois[n];
}
// Linha por linha da coluna: qual herói é (pelo rosto) e qual o ícone dele
function colunaHerois(img) {
  var linhas = [], conf = [];
  for (var t = 1; t <= 5; t++) if (heroiDaTropa(t)) conf.push({ t: t, n: heroiDaTropa(t) });
  for (var k = 0; k < 5; k++) {
    var yb = Math.round(245 + 95.3 * k);
    if (!achaEmImg(img, "barra", [1300, yb - 20, 140, 40])) continue;
    var yf = yb - 45, reg = [1330, yf - 45, 110, 60];
    var l = { y: yf, tropa: 0, nome: "", mao: !!achaEmImg(img, "handp", reg), tenda: !!achaEmImg(img, "tentp", reg),
      volta: !!achaEmImg(img, "volta1", reg), horn: !!achaEmImg(img, "hornp", reg) };
    for (var c = 0; c < conf.length && !l.tropa; c++) {
      T.heroi = imgHeroi(conf[c].n);
      if (achaEmImg(img, "heroi", [1330, yf - 32, 90, 64])) { l.tropa = conf[c].t; l.nome = conf[c].n; }
    }
    l.t1 = l.tropa == 1;
    linhas.push(l);
  }
  return linhas;
}
function iconeTxt(l) { return l.mao ? "coletando" : l.tenda ? "parada" : l.volta ? "voltando" : l.horn ? "no comício" : "andando/ocupada"; }
// Farm pela coluna: cada tropa de farm é achada pelo rosto do herói.
// Fora da coluna = no castelo (livre). Barraquinha = parada (livre). Mãozinha, setinha (voltando com recurso),
// pezinhos etc. = ocupada. Devolve também a lista de tropas livres para abrir direto o recurso de cada uma.
var ULTIMA_COLUNA = null;
var castDesconfia = {};   // tropa saiu "no castelo" mas estava ocupada -> não confia nesse "no castelo" por uns minutos
function farmNaColuna(img) {
  var ls = colunaHerois(img);
  if (!ls.length) return null;                       // não deu para ler a coluna: usa o jeito antigo
  var d = divisaoTropas(), r = { livres: [], noCastelo: [], estados: {}, coletando: 0, tenda: 0, fora: 0, t1: null, linhas: ls.length };
  ls.forEach(function (l) { if (l.t1) r.t1 = l; });
  if (farmSemHeroi().length) {                       // falta herói em alguma tropa de farm: conta do jeito simples
    var f = ls.filter(function (l) { return !l.t1; });
    r.fora = f.length; r.coletando = f.filter(function (l) { return l.mao; }).length; r.tenda = f.filter(function (l) { return l.tenda; }).length;
    r.livre = r.coletando < totalFarm() && (r.tenda > 0 || r.fora < totalFarm());
    r.livres = null;
    return r;
  }
  // Linha com rosto que não reconheci (algo na frente do rosto, ex.: nome de jogador): pode ser uma tropa de farm
  var semRosto = ls.filter(function (l) { return !l.tropa; }).length;
  for (var t in d) {
    var l = null;
    for (var q = 0; q < ls.length; q++) if (ls[q].tropa == t) l = ls[q];
    if (!l && semRosto > 0) { semRosto--; r.estados[t] = "não reconheci o rosto (conto como ocupada)"; continue; }
    if (!l) { r.estados[t] = "no castelo"; r.livres.push(Number(t)); r.noCastelo.push(Number(t)); continue; }
    r.fora++;
    if (l.mao) r.coletando++;
    if (l.tenda) { r.tenda++; r.livres.push(Number(t)); }
    r.estados[t] = iconeTxt(l);
  }
  r.livre = r.livres.length > 0;
  return r;
}

// Olha a coluna de heróis da direita na tela principal.
// - Se já tem tantos heróis COLETANDO (mãozinha verde) quanto tropas de farm marcadas: não precisa abrir nada.
// - Senão, só abre se tiver barraquinha (herói parado) ou "+" (herói no castelo).
function temHeroiLivreNaTela() {
  // Jeito novo: lê a coluna linha por linha (rosto de cada herói). Lê 3 vezes com 1,5 s entre elas e só
  // considera livre a tropa que saiu livre em TODAS as leituras: a coluna se mexe (herói entrando/saindo,
  // logo depois de mandar a tropa 1 para um comício) e uma leitura no meio disso dá "no castelo" sem estar.
  var livresAll = null, ult = null;
  for (var v1 = 0; v1 < 3; v1++) {
    if (v1) sleep(1500);
    var im1 = tela(), fc = farmNaColuna(im1);
    im1.recycle();
    if (!fc) continue;
    ult = fc;
    if (!fc.livres) break;                       // jeito simples (falta herói configurado)
    if (livresAll === null) livresAll = fc.livres.slice();
    else livresAll = livresAll.filter(function (t) { return fc.livres.indexOf(t) >= 0; });
    if (!livresAll.length) break;                // alguma leitura disse "nenhuma livre": não precisa ler mais
  }
  ULTIMA_COLUNA = ult;
  if (ult) {
    if (ult.livres) {
      ult.livres = livresAll || [];
      ult.livre = ult.livres.length > 0;
      ult.noCastelo = (ult.noCastelo || []).filter(function (t) { return ult.livres.indexOf(t) >= 0; });
      var lst = [];
      for (var tt in ult.estados) lst.push(tt + " " + heroiDaTropa(tt) + ": " + ult.estados[tt]);
      console.log("Coluna: " + lst.join(" | ") + " → " + (ult.livre ? "livre(s): " + ult.livres.join(", ") : "nenhuma livre"));
    } else console.log("Coluna: " + ult.fora + " tropa(s) de farm fora, " + ult.coletando + " coletando, " + ult.tenda + " com barraquinha → " + (ult.livre ? "tem tropa livre" : "nenhuma livre"));
    return ult.livre;
  }
  // Lê duas vezes (a coluna demora um pouco para aparecer inteira depois de ir para o mapa)
  var coletando = 0, livre = null, reg = [1200, 90, 240, 620];
  for (var v = 0; v < 2; v++) {
    if (v) sleep(1500);
    var img = tela();
    coletando = Math.max(coletando, contaNaColuna(img, "handp"));
    if (!livre) livre = achaEmImg(img, "tentp", reg) || achaEmImg(img, "plus", reg);
    img.recycle();
    if (coletando >= totalFarm()) break;
  }
  console.log("Coluna da direita: " + coletando + " coletando, livre=" + !!livre);
  if (coletando >= totalFarm()) return false;
  return !!livre;
}

// Estado de um card de tropa pelo ícone no canto: "livre" (barraquinha ou sem ícone) ou "ocupado"
function estadoCard(img, centro) {
  var ix = centro[0] + ICONE[0], iy = centro[1] + ICONE[1];
  if (achaEmImg(img, "tent", [ix - 30, iy - 30, 60, 60])) return "livre";
  if (achaEmImg(img, "volta", [ix - 30, iy - 30, 60, 60]) || achaEmImg(img, "voltac", [ix - 30, iy - 30, 60, 60])) return "ocupado";   // voltando com recurso: não dá para mandar coletar de novo
  // Sem ícone nenhum (herói dentro do castelo) também é livre
  var cor = 0;
  for (var y = iy - 14; y <= iy + 14; y += 2)
    for (var x = ix - 14; x <= ix + 14; x += 2) {
      var c = px(img, x, y), r = colors.red(c), g = colors.green(c), b = colors.blue(c);
      // Os ícones de ocupado são verdes (mãozinha, pezinhos) ou azuis (berrante). O dourado do card
      // selecionado e a engrenagem cinza NÃO contam (a tropa selecionada estava saindo como ocupada).
      if ((g > r + 40 && g > b + 30) || (b > r + 50 && b > g + 10)) cor++;
    }
  return cor < 12 ? "livre" : "ocupado";
}

// Centros dos cards visíveis agora. Sem rolar: 1, 2, 3. Rolado: acha o "4" e calcula 4 e 5.
function centrosRolado(img) {
  var d4 = achaEmImg(img, "dig4", [0, 585, 1060, 70]);
  if (!d4) return null;
  var c4 = [d4[0] + 119, 714];
  return { 4: c4, 5: [c4[0] + CARD_PASSO, 714] };
}
// Onde está a lista de cards agora? Olha o "4" do card da tropa 4:
// no começo ele fica na direita (x ~938); arrastada, fica na esquerda.
function xDoDigito4() {
  var img = tela(), d4 = achaEmImg(img, "dig4", [0, 585, 1060, 70]);
  img.recycle();
  return d4 ? d4[0] : null;
}
// Só arrasta se precisar, e confere depois de cada arrastada (no máximo 2)
function cardsNoComeco() {
  for (var k = 0; k < 3; k++) {
    var x = xDoDigito4();
    if (x !== null && x > 850) return true;
    if (k == 2) break;
    rolarCards(false);
  }
  return false;
}
function cardsArrastados() {
  for (var k = 0; k < 3; k++) {
    var x = xDoDigito4();
    if (x !== null && x < 700) return true;
    if (k == 2) break;
    rolarCards(true);
  }
  return false;
}
function rolarCards(praEsquerda) {
  var y = 714 * fator;
  if (praEsquerda) swipe(900 * fator, y + random(-5, 5), 150 * fator, y + random(-5, 5), random(500, 700));
  else swipe(150 * fator, y + random(-5, 5), 900 * fator, y + random(-5, 5), random(500, 700));
  espera(1000, 1500);
}

// Lê o estado das tropas 2 a 5 (na tela de escolher tropa). Deixa os cards rolados para a esquerda.
function lerEstados() {
  var est = {};
  // O jogo lembra a lista rolada da última vez: volta para o começo antes de ler 2 e 3
  cardsNoComeco();
  var img = tela();
  est[2] = estadoCard(img, TROPA[2]);
  est[3] = estadoCard(img, TROPA[3]);
  img.recycle();
  cardsArrastados();
  img = tela();
  var c = centrosRolado(img);
  if (c) {
    est[4] = estadoCard(img, c[4]);
    est[5] = c[5][0] + ICONE[0] < 1060 ? estadoCard(img, c[5]) : "ocupado";
  } else { est[4] = "ocupado"; est[5] = "ocupado"; }
  img.recycle();
  console.log("Tropas: 2=" + est[2] + " 3=" + est[3] + " 4=" + est[4] + " 5=" + est[5]);
  return est;
}

// Fecha a tela de escolher tropa sem mandar ninguém
function fecharTropas() {
  if (acha("mob")) { toca(real(FECHAR_TROPAS)); espera(1200, 1800); }
}

// Manda a tropa t coletar o recurso r. Devolve "ok", "ocupada" ou "falhou: ..."
// Quanto ainda tem no ponto de coleta ("Restante" no painel que abre depois do BUSCAR)
function lerRestante() {
  var img = tela(), t = lerTexto(img, [420, 480, 160, 34], 3);
  img.recycle();
  var d = String(t || "").replace(/[Oo]/g, "0").replace(/[^\d]/g, "");
  var n = d ? parseInt(d, 10) : null;
  console.log("Restante lido: '" + t + "' -> " + n);
  return n;
}
// Acha a aba do recurso pelo NOME escrito no cartão (ALIMENTO, MADEIRA, PEDRA, OURO), em qualquer posição.
// Eventos (ex.: Pedreira Rica, Fazenda Abundante) entram no meio da lista e empurram as outras.
// Não achou: arrasta a lista para ver as da direita (2x); ainda não: volta tudo para o começo e olha de novo.
function rolarAbas(verDireita) {
  var y = 790 * fator;
  if (verDireita) swipe(1250 * fator, y + random(-5, 5), 350 * fator, y + random(-5, 5), random(700, 900));
  else swipe(350 * fator, y + random(-5, 5), 1250 * fator, y + random(-5, 5), random(700, 900));
  espera(900, 1300);
}
function abrirAba(r) {
  var passos = [null, true, true, false, false, false];
  for (var i = 0; i < passos.length; i++) {
    if (passos[i] !== null) rolarAbas(passos[i]);
    var img = tela(), p = achaEmImg(img, "aba_" + r, [0, 780, 1440, 120]);
    if (r == "ouro" && p) {
      // A aba "Mina de Ouro Rica" (evento) tem o MESMO ícone de barras de ouro. NÃO é pra mandar pra ela:
      // se o OURO achado for a Mina de Ouro Rica, procura o OURO normal fora da coluna dela.
      var rica = achaEmImg(img, "ourorica", [0, 820, 1440, 80]);
      if (rica && Math.abs(rica[0] - p[0]) < 110) {
        var rx = Math.round(rica[0]);
        var esq = (rx - 110 > 30) ? achaEmImg(img, "aba_ouro", [0, 780, rx - 110, 120]) : null;
        var dir = (rx + 110 < 1410) ? achaEmImg(img, "aba_ouro", [rx + 110, 780, 1440 - (rx + 110), 120]) : null;
        p = esq || dir || null;
        if (i == 0) log("Farm: ignorando a Mina de Ouro Rica (evento), procuro o OURO normal");
      }
    }
    img.recycle();
    if (p) { toca(real([p[0], p[1] - 40])); return true; }
    if (i == 0 && !(r == "ouro")) log("Farm: aba " + r + " não está à vista, procurando na lista");
  }
  return false;
}
// Lupa → aba do recurso → BUSCAR, até achar um ponto com pelo menos o mínimo configurado
function buscarPonto(r) {
  var minimo = CFG.restMin * 1000000;
  for (var tent = 0; tent < 5; tent++) {
    var lupa = irProMapa();
    if (!lupa) return { erro: "falhou: sem lupa" };
    var ab = abrirBusca(lupa);
    if (ab) return { erro: ab };
    log("Farm: aba " + r + (tent ? " (busca " + (tent + 1) + ")" : ""));
    if (!abrirAba(r)) return { erro: "falhou: não achei a aba " + r + " na lista de busca" };
    espera(1000, 1600);
    var img = tela(), bus = achaEmImg(img, "bus", [0, 450, 1000, 180]);
    img.recycle();
    if (!bus || bus[0] > 600) return { erro: "falhou: não abriu a aba " + r };   // (o BUSCAR das tribos fica mais à direita)
    log("Farm: BUSCAR (" + r + ")");
    toca(real(bus));
    espera(2500, 3500);
    var col = esperaAchar("col", 5);
    if (!col) {
      // O toque no BUSCAR às vezes não pega: se o painel de busca ainda está aberto, toca de novo
      var im2 = tela(), bus2 = achaEmImg(im2, "bus", [0, 450, 1000, 180]);
      im2.recycle();
      if (bus2 && bus2[0] <= 600) { log("Farm: o BUSCAR não respondeu, tocando de novo"); toca(real(bus2)); espera(2500, 3500); }
      col = esperaAchar("col", 6);
    }
    if (!col) return { erro: "falhou: não achei o botão COLETAR (" + r + ")" };
    var resta = lerRestante();
    if (resta === null || resta >= minimo || !minimo) return { col: col };   // sem leitura: segue (não trava o farm)
    log("Farm: " + r + " com só " + Math.round(resta / 1000) + " mil, buscando outro (mínimo " + CFG.restMin + " Mi)");
  }
  return { erro: "nenhum ponto de " + r + " com " + CFG.restMin + " Mi ou mais por perto (5 buscas)" };
}
function enviarTropa(t, r, est) {
  var achado = buscarPonto(r);
  if (achado.erro) return achado.erro;
  var col = achado.col;
  toca(col);
  espera(1500, 2500);
  var abriu = esperaAchar("mob", 6);
  if (!abriu) {   // o toque no COLETAR às vezes não pega (o painel ainda estava abrindo): toca de novo
    var col2 = acha("col");
    if (col2) { log("Farm: o COLETAR não respondeu, tocando de novo"); toca(col2); espera(1500, 2500); abriu = esperaAchar("mob", 6); }
  }
  if (!abriu) return "falhou: a tela de escolher tropa não abriu";

  if (!est.lido) {
    var e = lerEstados();
    for (var k in e) est[k] = e[k];
    est.lido = true;
  }
  if (est[t] != "livre") {
    // Essa tropa está ocupada. Só usa outra tropa livre neste ponto se ela for do MESMO recurso
    // (cada tropa tem o seu recurso: 2=alimento, 3=madeira...). Senão fecha e cada uma vai no seu.
    var dv = divisaoTropas(), outra = null;
    for (var q = 2; q <= 5 && !outra; q++) if (est[q] == "livre" && dv[q] == r) outra = q;
    if (!outra) { fecharTropas(); return "ocupada"; }
    t = outra;
  }

  // Posição do card da tropa t
  var centro;
  if (t <= 3) {
    cardsNoComeco();
    centro = TROPA[t];
  } else {
    // Sempre do mesmo jeito que na leitura: começo da lista e depois UMA arrastada para a esquerda
    cardsArrastados();
    var img2 = tela(), c = centrosRolado(img2);
    img2.recycle();
    if (!c || c[t][0] > 1000) { fecharTropas(); return "falhou: não achei o card da tropa " + t; }
    centro = c[t];
  }
  // Confere de novo o card antes de tocar: se tiver mãozinha/pezinhos (ocupada), não manda
  var imc = tela(), agora = estadoCard(imc, centro);
  imc.recycle();
  if (agora != "livre") {   // pode ser a lista ainda deslizando: confere mais uma vez
    sleep(700);
    imc = tela(); agora = estadoCard(imc, centro); imc.recycle();
  }
  if (agora != "livre") {
    console.log("Farm: na hora de tocar, o card da tropa " + t + " parecia ocupado (" + centro + ")");
    est[t] = "ocupado"; fecharTropas(); return "ocupada (conferi o card antes de tocar)";
  }
  log("Farm: mandando tropa " + t + " para " + r);
  toca(real(centro));
  espera(800, 1300);
  // Tocar numa tropa que está coletando abre "Parar de coletar e reconvocar?": cancela e não manda essa
  var imr = tela(), rv = achaEmImg(imr, "reconv"), cn = rv ? achaEmImg(imr, "cancelar2") : null;
  imr.recycle();
  if (rv) {
    log("Farm: a tropa " + t + " já estava coletando (o jogo perguntou se quer reconvocar): cancelei");
    if (cn) toca(real(cn)); else voltarTela();
    espera(1000, 1500);
    est[t] = "ocupado";
    fecharTropas();
    return "ocupada";
  }
  var mob = acha("mob");
  if (!mob) return "falhou: sumiu o botão MOBILIZAR";
  toca(mob);
  espera(2000, 3000);
  // A tela às vezes demora para fechar depois do MOBILIZAR: espera até ~6 s antes de dizer que não foi
  var ainda = true;
  for (var w = 0; w < 6 && ainda; w++) { ainda = !!acha("mob"); if (ainda) sleep(1000); }
  // Se o MOBILIZAR continuar na tela, o jogo pode ter ignorado o toque: tenta mais uma vez antes de desistir
  if (ainda) {
    var mob2 = acha("mob");
    if (mob2) {
      log("Farm: o MOBILIZAR não respondeu, tocando de novo (tropa " + t + ")");
      toca(mob2); espera(2000, 3000);
      ainda = true;
      for (var w2 = 0; w2 < 6 && ainda; w2++) { ainda = !!acha("mob"); if (ainda) sleep(1000); }
    }
  }
  if (ainda) { fecharTropas(); return "falhou: o MOBILIZAR não funcionou (tropa " + t + ")"; }
  est[t] = "ocupado";
  return "ok:" + t;
}

function farm() {
  var d = divisaoTropas(), tropas = Object.keys(d);
  if (!tropas.length) return "nenhuma tropa marcada para farmar";
  var lupa = irProMapa();
  if (!lupa) return "falhou: sem lupa";
  if (farmSemHeroi().length) return "configure os heróis das tropas " + farmSemHeroi().join(", ") + " (Configurar tropas)";
  if (!temHeroiLivreNaTela()) return "tropas de farm já coletando ou ocupadas (tela principal)";
  // Pela coluna já sabe quais tropas estão livres: vai direto nelas (e no recurso de cada uma)
  if (ULTIMA_COLUNA && ULTIMA_COLUNA.livres && ULTIMA_COLUNA.livres.length) tropas = ULTIMA_COLUNA.livres.map(String);
  var noCastelo = (ULTIMA_COLUNA && ULTIMA_COLUNA.noCastelo) || [];
  var agoraF = Date.now();
  tropas = tropas.filter(function (k) {
    if (noCastelo.indexOf(Number(k)) >= 0 && castDesconfia[k] && castDesconfia[k] > agoraF) {
      log("Farm: tropa " + k + " saiu 'no castelo', mas há pouco estava ocupada — pulo por ora (evito busca à toa)");
      return false;
    }
    return true;
  });
  if (!tropas.length) return "tropas de farm: as 'livres' da coluna ainda não são confiáveis (estavam ocupadas), vejo de novo depois";
  fecharLista();   // a lista de comícios fica aberta para vigiar; fecha antes de farmar

  // Cada tropa vai no SEU recurso (configuração: alimento, madeira, pedra, ouro, nessa ordem a partir da tropa 2).
  // Só se o recurso dela não tiver ponto bom por perto ela tenta outro.
  var plano = tropas.map(function (k) { return d[k]; });
  var est = { lido: false }, enviadas = [], avisos = [], semPonto = {};
  for (var i = 0; i < tropas.length; i++) {
    var t = Number(tropas[i]);
    if (est.lido && est[t] != "livre") continue;
    var r = semPonto[d[t]] ? null : d[t];
    for (var k = 0; k < plano.length && !r; k++) if (!semPonto[plano[k]]) r = plano[k];   // o dela não tem ponto: outro
    if (!r) break;   // nenhum recurso com ponto bom agora
    var res = enviarTropa(t, r, est);
    if (res.indexOf("ocupada") == 0 && noCastelo.indexOf(t) >= 0) castDesconfia[t] = Date.now() + 240000;
    if (res.indexOf("ok:") == 0) {
      var tu = Number(res.substring(3));
      enviadas.push(tu + "→" + r);
      if (tu != t) i--;   // usou outra tropa: esta ainda pode ser conferida de novo (vai aparecer como ocupada e é pulada)
      continue;
    }
    // Problema só com este ponto/recurso (busca, COLETAR, tela de tropa): tenta os outros recursos com a mesma tropa
    if (/COLETAR|tela de escolher tropa|não abriu a aba/.test(res)) { semPonto[r] = true; avisos.push(r + ": " + res.replace(/^falhou: /, "")); fecharTropas(); i--; continue; }
    if (res.indexOf("falhou") == 0) return res + (enviadas.length ? " (já tinha enviado: " + enviadas.join(", ") + ")" : "");
    if (/nenhum ponto/.test(res)) { semPonto[r] = true; avisos.push(res); i--; continue; }   // mesma tropa, outro recurso
    avisos.push("tropa " + t + ": " + res);
  }
  var txt = enviadas.length ? "OK: enviei " + enviadas.join(", ") : "nenhuma tropa de farm enviada";
  return txt + (avisos.length ? " (" + avisos.join("; ") + ")" : "");
}

// ---------------- COMÍCIOS (agrupamentos da aliança) ----------------
// Usa a tropa 1 quando a energia não dá para as tribos. Entrar em comício não gasta energia.
var tropa1LivreEm = 0;   // até quando as TRIBOS esperam (tropa 1 no comício) — configurável no pop-up
var comicioDeNovoEm = 0; // pequena pausa para não abrir a lista sem parar
var tropa1ComicioEm = 0; // até quando NÃO tenta comício novo (só logo depois de mobilizar; o resto é pelo ícone do card)
var tropa1PrintEm = 0;
var t1VoltandoVisto = 0;  // última vez que a coluna da direita mostrou a tropa 1 com a setinha de voltar   // print do card da tropa 1 ocupada (no máximo 1 a cada 15 min, para calibrar os ícones)

// Estado da tropa 1 pelo ícone do card, na tela de escolher a tropa do comício.
// Só manda quando: barraquinha (na cidade), setinha de voltar (voltando) ou sem ícone.
// Pezinhos/mãozinha (verde), berrante (azul) ou espadas (vermelho/laranja) = ocupada: não manda.
function estadoTropa1(img) {
  var c = TROPA[1], ix = c[0] + ICONE[0], iy = c[1] + ICONE[1];
  if (achaEmImg(img, "volta", [ix - 30, iy - 30, 60, 60]) || achaEmImg(img, "voltac", [ix - 30, iy - 30, 60, 60])) return "voltando";
  if (achaEmImg(img, "tent", [ix - 30, iy - 30, 60, 60])) return "livre";
  var verde = 0, azul = 0, verm = 0;
  for (var y = iy - 14; y <= iy + 14; y += 2)
    for (var x = ix - 14; x <= ix + 14; x += 2) {
      var p = px(img, x, y), r = colors.red(p), g = colors.green(p), b = colors.blue(p);
      if (g > r + 40 && g > b + 30) verde++;
      else if (b > r + 50 && b > g + 10) azul++;
      else if (r > g + 70 && r > b + 70) verm++;   // o dourado do card selecionado não passa daqui
    }
  if (verde >= 12) return "andando";
  if (azul >= 12) return "no comício";
  if (verm >= 12) return "lutando";
  return "livre";
}

// Lê texto de um pedaço da tela com o OCR do AutoX (Paddle; se não tiver, ML Kit)
function lerTexto(img, reg, escala) {
  var txt = "";
  try {
    var c = images.clip(img, reg[0], reg[1], reg[2], reg[3]);
    var g = images.scale(c, escala || 3, escala || 3);
    try { txt = String(paddle.ocrText(g).join(" ")); } catch (e1) {
      try { txt = String(gmlkit.ocrText(g, "la")); } catch (e2) { txt = ""; }
    }
    c.recycle(); g.recycle();
  } catch (e) {}
  return txt;
}

// Lê o nível do alvo na tela "Detalhes da tropa" (canto de cima, ex.: "Nv.11")
function lerNivel() {
  var img = tela(), best = { n: 0, s: 0 };
  [[11, "nv11"], [10, "nv10"]].forEach(function (p) {
    try {
      var m = images.matchTemplate(img, T[p[1]], { threshold: 0.6, max: 1, region: [1150, 115, 160, 60] });
      var b = m.best();
      if (b && b.similarity > best.s) best = { n: p[0], s: b.similarity };
    } catch (e) {}
  });
  if (best.s >= 0.88) { img.recycle(); return best.n; }
  var txt = lerTexto(img, [1150, 115, 160, 60], 3);
  img.recycle();
  var mm = /(\d{1,2})/.exec(txt.replace(/[Oo]/g, "0").replace(/[lI]/g, "1"));
  var nivel = mm ? parseInt(mm[1], 10) : 0;
  console.log("Nível lido (OCR): '" + txt + "' -> " + nivel);
  return nivel;
}

// Comícios esperando gente (ícone azul do berrante), com o tempo que falta de cada um.
// Ordena do MENOR tempo para o maior e descarta os que têm menos de 20 segundos.
function linhasEsperando() {
  var img = tela(), lista = [], y0 = 350;
  var todosW = achaTodos(img, "wait", [300, 350, 140, 550]);   // todas as linhas (antes podia pular a de cima)
  for (var k = 0; k < todosW.length && k < 6; k++) {
    var p = todosW[k];
    var txt = lerTexto(img, [Math.round(p[0]) + 10, Math.round(p[1]) - 17, 120, 34], 3);
    var m = /(\d{1,2})\s*[:.]\s*(\d{2})\s*[:.]\s*(\d{2})/.exec(txt.replace(/[Oo]/g, "0"));
    var seg = m ? parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10) : null;
    // Bonequinho verde do lado da foto de quem chamou = já tem tropa minha nesse comício
    var verdes = 0;
    for (var yy = -6; yy <= 6; yy++)
      for (var xx = -6; xx <= 6; xx++) {
        var c = px(img, Math.round(p[0] - 79 + xx), Math.round(p[1] - 45 + yy));
        if (colors.green(c) > 150 && colors.red(c) < 110 && colors.blue(c) < 110) verdes++;
      }
    // Espadas douradas no meio da linha = ataque a tribo/estandarte. Mãozinha azul = reforço a jogador (ignora).
    var ataque = !!achaEmImg(img, "sword", [Math.round(p[0]) + 27, Math.round(p[1]) - 52, 50, 50]);
    lista.push({ p: p, seg: seg, minha: verdes >= 8, ataque: ataque, prazo: seg === null ? null : Date.now() + seg * 1000 });   // (no seu print deu 19 com a tropa lá e 0 sem)
  }
  img.recycle();
  var ok = lista.filter(function (l) { return l.ataque && !l.minha && (l.seg === null || l.seg >= 20); });
  ok.sort(function (a, b) { return (a.seg === null ? 99999 : a.seg) - (b.seg === null ? 99999 : b.seg); });
  console.log("Comícios esperando: " + lista.map(function (l) {
      return (l.ataque ? "" : "[reforço]") + (l.minha ? "[minha]" : "") + (l.seg === null ? "?" : l.seg + "s");
    }).join(", ") +
    " | dá tempo: " + ok.length);
  return { todas: lista.length, ok: ok, minha: lista.some(function (l) { return l.minha; }) };
}
// A lista de comícios está aberta? (cada linha tem a setinha ">" laranja na direita, em qualquer situação)
function listaAberta(img) {
  return !!achaEmImg(img, "seta", [520, 380, 80, 520]);
}
// Alguma linha da lista tem o bonequinho verde (tropa minha lá)? Olha TODAS as linhas,
// inclusive as que já estão caminhando ou lutando. Só olha, não toca.
function minhaNaLista(img) {
  var y0 = 380;
  for (var k = 0; k < 6; k++) {
    var s = achaEmImg(img, "seta", [520, y0, 80, 900 - y0]);
    if (!s) return false;
    var py = Math.round(s[1]) - 25, verdes = 0;
    for (var yy = -6; yy <= 6; yy++)
      for (var xx = -6; xx <= 6; xx++) {
        var c = px(img, 285 + xx, py + yy);
        if (colors.green(c) > 150 && colors.red(c) < 110 && colors.blue(c) < 110) verdes++;
      }
    if (verdes >= 8) return true;
    y0 = Math.round(s[1]) + 30;
    if (y0 > 870) return false;
  }
  return false;
}
abrirLista.fechar = function () {
  var img = tela(), h = achaHorn(img);
  img.recycle();
  if (h) { toca(real(h)); espera(1200, 1800); }
};
function abrirLista() {
  var img = tela();
  if (listaAberta(img)) { img.recycle(); return true; }   // já está aberta: não toca em nada
  var h = achaHorn(img);
  img.recycle();
  if (!h) return false;
  toca(real(h));
  espera(1500, 2200);
  return true;
}
function voltarDetalhes() {
  var b = esperaVoltar(3);
  if (b) { toca(b); espera(1500, 2200); return; }
  // Não reconheci a setinha: se ainda está na tela do comício (PARTICIPAR), toca no canto de cima (voltar)
  if (acha("part") || acha("mob")) {
    if (acha("mob")) fecharTropas();
    if (acha("part")) { log("Comício: não achei a setinha de voltar, tocando no canto de cima à esquerda"); registrarErro("Comício: setinha de voltar não reconhecida"); toca(real([66, 30])); espera(1500, 2200); }
  }
}
function fecharLista() {
  if (achaVoltar()) voltarDetalhes();
  var img = tela(), aberta = listaAberta(img);
  img.recycle();
  if (aberta) abrirLista.fechar();   // tocar no berrante de novo fecha a lista
}

// Lê o alvo na tela "Detalhes da tropa": é Estandarte Preto? Qual o nível?
function lerAlvo() {
  var img = tela();
  var est = !!achaEmImg(img, "estand", [1000, 60, 320, 120]);
  var txt = lerTexto(img, [1000, 70, 340, 80], 2);
  if (!est && /standar|ndarte|preto/i.test(txt)) est = true;
  var gig = /gigante|b.rbar/i.test(txt);   // Gigante Bárbaro: sempre entra, igual ao Estandarte (ignora o nível)
  // Distância de quem chamou (ex.: "33 km", embaixo do nome)
  var km = null, tk = lerTexto(img, [765, 165, 125, 45], 3);
  var mk = /(\d[\d.,]*)\s*k/i.exec(tk) || /(\d+)/.exec(tk);
  if (mk) km = parseFloat(mk[1].replace(/\./g, "").replace(",", "."));
  img.recycle();
  return { estandarte: est, gigante: gig, nivel: lerNivel(), km: km };
}

var autoVistoEm = 0;   // quando o "Auto." (Batalha Automática da tropa 1) foi visto no mapa
// "A tropa está em batalha automática. Interromper?" → CONFIRMAR (o comício vale mais)
function confirmarInterromper() {
  for (var i = 0; i < 3; i++) {
    if (!acha("interromper")) return false;
    var c = acha("confirmarint");
    if (c) { log("Comício: interrompi a Batalha Automática (CONFIRMAR)"); toca(c); espera(1200, 1800); return true; }
    sleep(500);
  }
  return false;
}
// Com a tela de detalhes aberta: Participar -> tropa 1 -> Mobilizar -> voltar
function entrarNoAberto(desc) {
  var part = esperaAchar("part", 4);
  if (!part) { voltarDetalhes(); return "falhou: não achei PARTICIPAR DO AGRUPAMENTO"; }
  log("Entrando no comício: " + desc);
  // O jogo às vezes ignora o toque no PARTICIPAR: se a tela de tropas não abrir e o botão continuar lá, toca de novo
  var abriu = false;
  for (var tp = 0; tp < 3 && !abriu; tp++) {
    if (tp) {
      var part2 = acha("part");
      if (!part2) break;
      log("Comício: o PARTICIPAR não respondeu, tocando de novo");
      part = part2;
    }
    toca(part);
    espera(1300, 1900);
    abriu = !!esperaAchar("mob", 4);
  }
  if (!abriu) { voltarDetalhes(); return "falhou: a tela de escolher tropa não abriu (toquei no PARTICIPAR e nada)"; }
  // A lista de cards pode ter ficado rolada (o farm rola para ver as tropas 4 e 5):
  // volta para o começo antes de tocar na tropa 1, senão toca na 3
  cardsNoComeco();
  // Confere o ícone da tropa 1 ANTES de tocar: voltando = pode ir; andando/lutando = não
  var imE = tela(), est1 = estadoTropa1(imE);
  imE.recycle();
  // A coluna da direita viu a setinha de voltar há pouco: está voltando, pode ir (o ícone do card às vezes engana)
  if (est1 != "livre" && est1 != "voltando" && Date.now() - t1VoltandoVisto < 30000) {
    console.log("Tropa 1 no card: " + est1 + ", mas a coluna mostrou a setinha de voltar: vou mandar");
    est1 = "voltando";
  }
  console.log("Tropa 1 no card: " + est1);
  // Tropa 1 está na Batalha Automática (tribos): comício bom tem prioridade, tira ela do automático.
  // (Depois do comício as tribos voltam para o automático sozinhas.)
  if (est1 != "livre" && est1 != "voltando" && Date.now() - autoVistoEm < 120000) {
    log("Comício: a tropa 1 está na Batalha Automática, tirando de lá para o comício " + desc);
    est1 = "automatico";
  }
  if (est1 != "livre" && est1 != "voltando" && est1 != "automatico") {
    if (Date.now() > tropa1PrintEm) { tropa1PrintEm = Date.now() + 15 * 60000; registrarErro("Comício: tropa 1 " + est1 + " (print para conferir o ícone)"); }
    fecharTropas(); voltarDetalhes();
    comicioDeNovoEm = Date.now() + (est1 == "lutando" ? 30000 : 20000);
    return "a tropa 1 está " + est1 + ", confiro de novo em " + (est1 == "lutando" ? 30 : 20) + " s";
  }
  if (est1 == "voltando") log("Comício: a tropa 1 está voltando, mandando para o comício " + desc);
  toca(real(TROPA[1]));
  espera(600, 1000);
  var mob = acha("mob");
  if (mob) { toca(mob); espera(1500, 2200); confirmarInterromper(); espera(800, 1200); }
  // A tela às vezes demora para fechar depois do MOBILIZAR: espera até ~6 s antes de concluir
  var ainda = true;
  for (var w = 0; w < 6 && ainda; w++) { ainda = !!acha("mob"); if (ainda) sleep(1000); }
  if (ainda && mob) {   // pode ter sido o toque que não pegou: tenta o MOBILIZAR mais uma vez
    var mob2 = acha("mob");
    if (mob2) { log("Comício: o MOBILIZAR não respondeu, tocando de novo"); toca(mob2); espera(1500, 2200); confirmarInterromper(); espera(800, 1200); }
    for (var w2 = 0; w2 < 4 && ainda; w2++) { ainda = !!acha("mob"); if (ainda) sleep(1000); }
  }
  if (ainda) {
    // O jogo não deixou mandar: a tropa 1 está ocupada em outra coisa. Não é erro, só espera.
    fecharTropas(); voltarDetalhes();
    comicioDeNovoEm = Date.now() + 20000;
    return "a tropa 1 está ocupada agora, tento de novo em 20 s";
  }
  tropa1LivreEm = Date.now() + 90000;   // tribos esperam
  tropa1ComicioEm = Date.now() + 45000; // logo depois de mobilizar o ícone ainda não mudou: não tenta outro
  voltarDetalhes();   // essa tela não fecha sozinha
 
  return "OK: tropa 1 foi para o comício " + desc;
}
function abrirLinha(l) {
  toca(real([l.p[0] + 150, l.p[1] - 20]));
  espera(1300, 1900);
  return !!esperaAchar("part", 4);
}

// Comícios que já foram conferidos e não servem (longe ou nível baixo): não abre de novo.
// Cada um é lembrado pelo horário em que acaba; some da memória quando esse horário passa.
var COM_RECUSADOS = [];
function recusado(prazo) {
  COM_RECUSADOS = COM_RECUSADOS.filter(function (c) { return c.prazo > Date.now() - 10000; });
  for (var i = 0; i < COM_RECUSADOS.length; i++) if (Math.abs(COM_RECUSADOS[i].prazo - prazo) < 6000) return COM_RECUSADOS[i];
  return null;
}
function comicios() {
  var lupa = irProMapa();
  if (!lupa) return "falhou: sem lupa";
  // Mesmo com a Batalha Automática ("Auto.") rodando, tenta: se a tropa 1 estiver caminhando ou voltando,
  // o jogo só muda a rota dela para o comício. Se estiver no meio de uma luta e o jogo não deixar,
  // o MOBILIZAR continua na tela e o bot só desiste por 1 minuto (não conta como erro).
  if (acha("auto")) autoVistoEm = Date.now();   // tropa 1 na Batalha Automática (tribos)
  if (!abrirLista()) return "nenhum comício aberto";

  // Espera a lista terminar de abrir (animação) e confere o bonequinho verde duas vezes,
  // antes de clicar em qualquer comício.
  for (var v = 0; v < 3; v++) {
    sleep(v ? 700 : 900);
    var imv = tela(), minha = listaAberta(imv) && minhaNaLista(imv);
    imv.recycle();
    if (minha) {
      tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + 120000);
      return "a tropa 1 já está num comício (bonequinho verde), só vigiando";
    }
  }

  var r = linhasEsperando();
  // Se algum comício já tem o bonequinho verde, a tropa 1 já está lá
  if (r.minha) {
   
    tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + 120000);
    return "a tropa 1 já está num comício (bonequinho verde)";
  }
  // Vários: rola a lista inteira para ver TODOS (não só os que cabem na tela), confere um por um
  // e escolhe: Estandarte Preto primeiro; senão o de menor tempo com o nível mínimo.
  var todos = todasAsLinhas();
  console.log("Comícios na lista (todos): " + todos.length);
  if (todasAsLinhas.minha) {   // rolando a lista apareceu o bonequinho verde numa linha que estava escondida
    tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + 120000);
    return "a tropa 1 já está num comício (bonequinho verde)";
  }
  if (!todos.length) return "nenhum comício de ataque esperando (com 20 s ou mais)";
  var conferidos = [], longe = [];
  for (var i = 0; i < todos.length && i < 6; i++) {
    var jaVi = recusado(todos[i].prazo);
    if (jaVi && jaVi.bom) { conferidos.push(jaVi.bom); continue; }      // já conferido e serve: não abre de novo
    if (jaVi) { if (jaVi.longe) longe.push(jaVi.motivo); continue; }   // já conferido: não abre de novo
    var lin = acharLinhaPorPrazo(todos[i].prazo);
    if (!lin) { console.log("Comício " + (i + 1) + ": sumiu da lista"); continue; }
    if (lin.seg !== null && lin.seg < 25) continue;   // não dá mais tempo
    if (!abrirLinha(lin)) {
      voltarDetalhes();
      if (todos.length == 1) { tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + 60000); return "não apareceu PARTICIPAR (a tropa 1 já deve estar nesse comício)"; }
      continue;
    }
    var al = lerAlvo();
    // Já está na tela do comício: se ele é o escolhido de qualquer jeito, entra direto (sem voltar e abrir de novo).
    // Escolhido = Estandarte Preto (o primeiro, a lista está em ordem de tempo) ou o único/último que sobrou sem outro bom antes.
    var serveJa = !(al.km !== null && al.km > CFG.distMax) && (al.estandarte || al.gigante || al.nivel >= CFG.comNivelMin);
    var estAntes = conferidos.some(function (c) { return c.est; });
    var ultimo = i == Math.min(todos.length, 6) - 1;
    // Também entra direto se ele acaba logo (menos de 60 s): conferindo os outros ele some antes de voltar
    var acabaLogo = lin.seg !== null && lin.seg < 60 && !conferidos.length;
    if (serveJa && !estAntes && (al.estandarte || al.gigante || (ultimo && !conferidos.length) || acabaLogo)) {
      var dsc = al.estandarte ? "Estandarte Preto" : (al.gigante ? "Gigante Bárbaro" : "Nv." + al.nivel);
      console.log("Comício " + (i + 1) + ": " + dsc + (al.km !== null ? ", " + al.km + " km" : "") + " — é o escolhido, entrando direto");
      COM_RECUSADOS.push({ prazo: todos[i].prazo, motivo: "ok", longe: false, bom: { prazo: todos[i].prazo, est: al.estandarte, gig: al.gigante, nivel: al.nivel, nome: dsc } });
      return entrarNoAberto(dsc);
    }
    voltarDetalhes();
    if (al.km !== null && al.km > CFG.distMax) {
      console.log("Comício " + (i + 1) + ": " + (al.estandarte ? "Estandarte Preto" : "Nv." + al.nivel) + " a " + al.km + " km (acima do limite)");
      var mot = (al.estandarte ? "Estandarte Preto" : "Nv." + al.nivel) + " a " + al.km + " km";
      longe.push(mot);
      COM_RECUSADOS.push({ prazo: todos[i].prazo, motivo: mot, longe: true });
      log("Erro: comício " + mot + ", acima do limite de " + CFG.distMax + " km configurado (não vou entrar nem abrir de novo)");
      registrarErro("Comício " + mot + " acima do limite de " + CFG.distMax + " km");
      continue;
    }
    console.log("Comício " + (i + 1) + ": " + (al.estandarte ? "ESTANDARTE PRETO " : "") + "Nv." + al.nivel +
      (al.km !== null ? ", " + al.km + " km" : "") + (lin.seg !== null ? ", " + lin.seg + "s" : ""));
    if (al.estandarte || al.gigante || al.nivel >= CFG.comNivelMin) {
      var bom = { prazo: todos[i].prazo, est: al.estandarte, gig: al.gigante, nivel: al.nivel, nome: (al.estandarte ? "Estandarte Preto" : al.gigante ? "Gigante Bárbaro" : "Nv." + al.nivel) };
      conferidos.push(bom);
      COM_RECUSADOS.push({ prazo: todos[i].prazo, motivo: "ok", longe: false, bom: bom });   // lembra que serve
    }
    else COM_RECUSADOS.push({ prazo: todos[i].prazo, motivo: "Nv." + al.nivel, longe: false });
  }
  if (!conferidos.length) {
    if (longe.length) return "tem comício, mas acima do limite de " + CFG.distMax + " km (" + longe.join(", ") + ")";
    return "nenhum comício com nível " + CFG.comNivelMin + "+ ou Estandarte Preto";
  }
  // Estandarte Preto ganha; empate = o que acaba primeiro (a lista já está em ordem de tempo)
  // Se o escolhido já partiu (sumiu), tenta o próximo da ordem em vez de desistir
  var ordem = conferidos.filter(function (c) { return c.est; }).concat(conferidos.filter(function (c) { return !c.est; }));
  ordem = ordem.filter(function (c) { return c.prazo - Date.now() >= 20000; });
  for (var oi = 0; oi < ordem.length; oi++) {
    var escolha = ordem[oi];
    var alvo = acharLinhaPorPrazo(escolha.prazo);
    if (!alvo) { console.log("Comício escolhido (" + (escolha.nome || (escolha.est ? "Estandarte Preto" : "Nv." + escolha.nivel)) + ") já partiu, tentando o próximo"); continue; }
    if (!abrirLinha(alvo)) { voltarDetalhes(); continue; }
    return entrarNoAberto(escolha.nome || (escolha.est ? "Estandarte Preto" : "Nv." + escolha.nivel));
  }
  return "os comícios bons já partiram enquanto eu conferia (tento de novo no próximo)";
}

// ---- Lista de comícios maior que a tela: rola para ver todas as linhas ----
function rolarListaCom(dir) {   // "baixo" = mostra as de baixo. Devolve false se a lista não mexeu
  var antes = tela();
  var x = 420, a = 470, b = 660;
  if (dir == "baixo") { var p1 = real([x, b]), p2 = real([x + random(-4, 4), a]); swipe(p1[0], p1[1], p2[0], p2[1], random(500, 700)); }
  else { var q1 = real([x, a]), q2 = real([x + random(-4, 4), b]); swipe(q1[0], q1[1], q2[0], q2[1], random(500, 700)); }
  espera(900, 1300);
  var depois = tela();
  var pedaco = images.clip(antes, 280, 500, 280, 120);
  var p = images.findImage(depois, pedaco, { threshold: 0.95, region: [270, 470, 300, 180] });
  pedaco.recycle(); antes.recycle(); depois.recycle();
  return !(p && Math.abs(p.y - 500) < 8);
}
function linhasInteiras() {   // só as linhas que aparecem inteiras na tela
  var r = linhasEsperando();
  if (r.minha) todasAsLinhas.minha = true;
  return r.ok.filter(function (l) { return l.p[1] >= 380 && l.p[1] <= 700 && l.prazo !== null; });
}
// Número em cima do berrante = quantos comícios tem. Até 3 cabem na tela: não precisa rolar.
function numeroDeComicios() {
  var img = tela(), h = achaHorn(img), n = null;
  if (h && achaEmImg(img, "num1", [Math.round(h[0]) + 8, Math.round(h[1]) - 36, 28, 30])) n = 1;   // o "1" por imagem (o OCR erra número sozinho)
  if (h && n === null) {
    var t = lerTexto(img, [Math.round(h[0]) + 2, Math.round(h[1]) - 34, 38, 30], 4);
    var m = /(\d+)/.exec(String(t).replace(/[Oo]/g, "0").replace(/[lI|]/g, "1"));
    if (m) n = parseInt(m[1], 10);
  }
  img.recycle();
  console.log("Número no berrante: " + (n === null ? "?" : n));
  return n;
}
var LISTA_ROLA = true;   // a lista tem mais linhas do que cabem na tela?
function todasAsLinhas() {
  todasAsLinhas.minha = false;
  var n = numeroDeComicios();
  // Conta as linhas da lista aberta: com menos de 3 estão todas na tela, não precisa rolar
  // (vale mesmo se o número do berrante foi lido errado).
  var vis0 = linhasEsperando().todas;
  if (vis0 < 3 && (n === null || n > vis0)) { console.log("Linhas na lista: " + vis0 + " (não precisa rolar)"); n = vis0; }
  LISTA_ROLA = !(n !== null && n <= 3);
  if (!LISTA_ROLA) {   // 1, 2 ou 3: estão todos na tela
    var vis = linhasInteiras();
    vis.sort(function (a, b) { return a.prazo - b.prazo; });
    return vis;
  }
  for (var i = 0; i < 2 && rolarListaCom("cima"); i++);   // a lista costuma abrir já no começo
  var todas = [], maxDesce = n ? Math.min(4, Math.ceil((n - 3) / 2) + 1) : 3;   // cada arrastada mostra ~2 linhas novas
  for (var k = 0; k <= maxDesce; k++) {
    linhasInteiras().forEach(function (l) {
      if (!todas.some(function (t) { return Math.abs(t.prazo - l.prazo) < 4000; })) todas.push(l);
    });
    if (k == maxDesce || !rolarListaCom("baixo")) break;
  }
  todas.sort(function (a, b) { return a.prazo - b.prazo; });
  return todas;
}
function acharLinhaPorPrazo(prazo) {   // acha a linha de novo (pelo horário em que acaba), rolando se precisar
  function procura() {
    var l = linhasInteiras();
    for (var i = 0; i < l.length; i++) if (Math.abs(l[i].prazo - prazo) < 5000) return l[i];
    return null;
  }
  // A lista pode ainda estar voltando (animação) depois de sair do comício: tenta 3 vezes
  var x = null;
  for (var ta = 0; ta < 3 && !x; ta++) {
    if (ta) sleep(900);
    if (!linhasEsperando().todas) { if (acha("part")) voltarDetalhes(); abrirLista(); }
    x = procura();
  }
  if (x || !LISTA_ROLA) return x;
  for (var i = 0; i < 3 && rolarListaCom("cima"); i++);
  for (var k = 0; k < 5; k++) {
    x = procura();
    if (x) return x;
    if (!rolarListaCom("baixo")) break;
  }
  return null;
}


// Se estiver na cidade (aparece o botão do mapa), vai para o mapa. Sem tocar em mais nada.
function garantirMapa() {
  fecharJanelas();
  var img = tela();
  var noMapa = achaEmImg(img, "lupa");
  var mapa = noMapa ? null : achaEmImg(img, "mapa", [0, 650, 300, 250]);
  img.recycle();
  if (mapa) { log("Estava na cidade, indo para o mapa"); toca(real(mapa)); espera(3000, 4000); return; }
  if (!noMapa && !sairDasTelas() && !acha("mapa")) telaDesconhecida("não achei a lupa nem o mapa (não sei sair desta tela)");
}

// Berrante cinza (normal) ou azul (destacado)
function achaHorn(img) { return achaEmImg(img, "horn", [330, 680, 190, 150]) || achaEmImg(img, "hornb", [330, 680, 190, 150]); }

// "Selo" = recorte do berrante com o número em cima, para perceber quando muda
var selo = null;
function guardarSelo() {
  try {
    var img = tela(), h = achaHorn(img);
    if (h) {
      var x = Math.round(h[0]) - 20, y = Math.round(h[1]) - 45, w = 60, hh = 60;
      if (T.__selo) T.__selo.recycle();
      T.__selo = images.clip(img, x, y, w, hh);
      CONF.__selo = 0.93;
      selo = { x: x, y: y, w: w, h: hh };
    }
    img.recycle();
  } catch (e) { selo = null; }
}

// Vigia rápida: só tira um print e procura o berrante (sem tocar em nada).
// Se apareceu comício, entra na hora.
function vigiarComicio(rodar) {
  fecharJanelas();
  if (Date.now() < comicioDeNovoEm) return;
  var img = tela();
  var horn = achaHorn(img);
  var noMapa = horn || achaEmImg(img, "lupa");
  var mapa = noMapa ? null : achaEmImg(img, "mapa", [0, 650, 300, 250]);
  img.recycle();
  if (!noMapa) {
    // Está na cidade: na cidade o berrante e os heróis não aparecem. Vai para o mapa e já confere o berrante.
    if (!mapa) return;
    log("Estava na cidade, indo para o mapa");
    toca(real(mapa));
    espera(3000, 4000);
    img = tela();
    horn = achaHorn(img);
    img.recycle();
  }
  if (!horn) { selo = null; return; }   // nenhum comício aberto
  // Algum herói da coluna da direita com o berrante azul = a tropa 1 já está num comício: não abre nada.
  // Lista já aberta com bonequinho verde = idem.
  var im3 = tela();
  // Herói da tropa 1 na coluna: berrante = já está num comício; setinha/barraquinha = pode ir;
  // pezinhos, espadas ou outro ícone = andando/lutando, não abre nada. Fora da coluna = no castelo (livre).
  var lin = colunaHerois(im3), j = null;
  for (var q = 0; q < lin.length; q++) if (lin[q].t1) j = lin[q];
  var jaNoComicio = (j ? j.horn : (lin.length ? false : !!achaEmImg(im3, "hornp", [1200, 90, 240, 620]))) || (listaAberta(im3) && minhaNaLista(im3));
  im3.recycle();
  if (j && !jaNoComicio && !j.volta && !j.tenda) { comicioDeNovoEm = Date.now() + 8000; return; }
  if (j && (j.volta || j.tenda)) tropa1ComicioEm = 0;   // voltando ou parada: libera na hora
  if (j && j.volta) t1VoltandoVisto = Date.now();     // a coluna viu a setinha de voltar (vale mais que o card)
  if (jaNoComicio) {
    tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + 120000);
    return;
  }
  // Se a tropa 1 já está num comício e o berrante não mudou (mesmo número), não abre a lista de novo
  if (selo && Date.now() < tropa1ComicioEm) {
    var im2 = tela(), igual = achaEmImg(im2, "__selo", [selo.x - 10, selo.y - 10, selo.w + 20, selo.h + 20]);
    im2.recycle();
    if (igual) return;
  }
  var res = rodar("Comícios", comicios);
  comicioDeNovoEm = Date.now() + 20000;
  // Guarda como está o berrante (com o número) para saber quando aparecer comício novo
  if (Date.now() < tropa1ComicioEm) guardarSelo(); else selo = null;   // não reabre a lista a cada 3 s se não tinha nenhum bom
}


// ---------------- GERENCIAR FILAS (martelo / soldado no canto) ----------------
var IR_X = 1272;   // coluna dos botões Ir/Acelerar/Resgatar na tela Gerenciar Filas
// Toca no ícone do canto (martelo ou soldado) para abrir Gerenciar Filas. Devolve {tipo, txt} ou null.
function abrirFilas(quem) {
  var img = tela();
  var ham = achaEmImg(img, "ham", [30, 530, 140, 140]), sold = ham ? null : achaEmImg(img, "sold", [30, 530, 140, 140]);
  var ic = ham || sold;
  var txt = ic ? lerTexto(img, [Math.round(ic[0]) - 35, Math.round(ic[1]) + 14, 75, 40], 3) : "";
  var nav = ic ? null : achaEmImg(img, "navio", [0, 500, 250, 200]);
  img.recycle();
  if (!ic) {
    // Ícone diferente no canto (ex.: hospital, evento): de vez em quando toca no mesmo lugar para conferir as filas
    var chave = quem || "x";
    if (quem && Date.now() >= (abrirFilas.forcarEm[chave] || 0)) {   // vale também para o navio
      abrirFilas.forcarEm[chave] = Date.now() + 25 * 60000;
      return { tipo: "desconhecido", txt: "", pos: [96, 598], forcado: true };
    }
    return null;
  }
  return { tipo: ham ? "construcao" : "treino", txt: txt, pos: ic };
}
abrirFilas.forcarEm = {};
// Toca no lugar do ícone do canto mesmo com outro ícone (hospital, evento...) e confere se abriu "Gerenciar filas".
// Devolve "" se abriu as filas, ou a mensagem para encerrar a tarefa.
function abrirFilasForcado() {
  log("Ícone diferente no canto: tocando nele para conferir as filas (a cada 25 min)");
  fecharLista();
  toca(real([96, 598]));
  espera(1800, 2500);
  for (var k = 0; k < 4; k++) {
    if (acha("hTrein") || acha("hConst") || acha("inat") || acha("resg") || acha("chev")) { log("Abriu as filas: conferindo"); return ""; }
    sleep(500);
  }
  // Abriu outra coisa (ex.: hospital ou evento): volta
  sairDasTelas(); garantirMapa();
  return "o ícone do canto é outro e não abriu as filas (volto a conferir em 25 min)";
}
// Todas as ocorrências de um template, de cima para baixo
function achaTodos(img, nome, reg) {
  // Acha um, depois procura de novo ACIMA e ABAIXO dele (antes só olhava abaixo e perdia os de cima
  // quando o melhor resultado era um de baixo — foi assim que tocou no "Ir" do FORJAR).
  var lista = [];
  function busca(y0, y1, prof) {
    if (y1 - y0 < 20 || prof > 8 || lista.length >= 10) return;
    var p = achaEmImg(img, nome, [reg[0], y0, reg[2], y1 - y0]);
    if (!p) return;
    lista.push(p);
    busca(y0, Math.round(p[1]) - 12, prof + 1);
    busca(Math.round(p[1]) + 12, y1, prof + 1);
  }
  busca(reg[1], reg[1] + reg[3], 0);
  lista.sort(function (a, b) { return a[1] - b[1]; });
  return lista;
}
// Texto com posição (Paddle OCR). Devolve [{t, x, y}] em coordenadas de trabalho.
function textosComPosicao(img, reg) {
  var out = [];
  try {
    var c = images.clip(img, reg[0], reg[1], reg[2], reg[3]), g = images.scale(c, 2, 2);
    var res = paddle.ocr(g);
    for (var i = 0; i < res.length; i++) {
      var b = res[i].bounds;
      out.push({ t: String(res[i].text || res[i].words || ""), x: reg[0] + (b.left + b.right) / 4, y: reg[1] + (b.top + b.bottom) / 4 });
    }
    c.recycle(); g.recycle();
  } catch (e) {}
  return out;
}
// Na tela Gerenciar Filas: acha a seção ("hConst" ou "hTrein"), resgata o que tiver para resgatar
// e devolve a posição do Ir da linha "Inativo" dessa seção (ou null).
// Rola a lista de filas até o título da seção aparecer (primeiro para cima, depois para baixo)
// A lista não mexeu? (compara um pedaço do meio antes e depois de arrastar)
function listaParada(antes, depois) {
  var pedaco = images.clip(antes, 400, 250, 560, 300);
  var p = images.findImage(depois, pedaco, { threshold: 0.95, region: [390, 200, 580, 400] });
  pedaco.recycle();
  return p && Math.abs(p.y - 250) < 8;
}
// Espera a lista parar de deslizar (depois de arrastar ela continua andando um pouco).
// Tocar com a lista andando só PARA a lista, não aperta o botão.
function esperarListaParar() {
  for (var k = 0; k < 6; k++) {
    var a = tela(); sleep(350); var b = tela();
    var parou = listaParada(a, b);
    a.recycle(); b.recycle();
    if (parou) return true;
  }
  return false;
}
function rolarAteSecao(secao) {
  function achou() {
    esperarListaParar();   // com a lista deslizando o título passa sem ser visto
    var img = tela(), h = achaEmImg(img, secao, [300, 60, 760, 800]);
    img.recycle();
    return h;
  }
  function puxa(dir) {   // "cima" = mostra o que está em cima; devolve false se a lista já estava no fim
    if (acha("lupa")) return false;   // estamos no mapa principal (painel de filas não abriu): NÃO arrasta o mapa
    // Arrasto LENTO e curto (uns 350 px): rápido o jogo "joga" a lista longe e o título passa direto sem aparecer
    var antes = tela(), x = 1000 * fator, a = 300 * fator, b = 650 * fator;
    if (dir == "cima") swipe(x, a, x + random(-5, 5), b, random(1300, 1600));
    else swipe(x, b, x + random(-5, 5), a, random(1300, 1600));
    espera(700, 1000);
    var depois = tela(), parou = listaParada(antes, depois);
    antes.recycle(); depois.recycle();
    return !parou;
  }
  var h = achou();
  if (!h && acha("lupa")) return false;   // painel de filas não abriu (estamos no mapa): não fica arrastando o mapa
  // Primeiro sobe até o começo da lista, depois desce até o fim; para assim que a lista não mexe mais
  var dirs = ["cima", "baixo"];
  for (var d = 0; d < 2 && !h; d++) {
    for (var i = 0; i < 10 && !h; i++) {   // arrastos menores: mais passos
      var mexeu = puxa(dirs[d]);
      h = achou();
      if (!mexeu) break;
    }
  }
  if (!h) return false;
  // se o título ficou muito embaixo, sobe um pouco para ver as linhas da seção
  if (h[1] > 600) { var x2 = 1000 * fator; swipe(x2, 650 * fator, x2, 300 * fator, random(1300, 1600)); espera(900, 1300); }
  return true;
}
function irDaSecao(secao) {
  irDaSecao.desceu = false;
  irDaSecao.resgatou = 0;
  if (!rolarAteSecao(secao)) {
    console.log("Não achei a seção " + (secao == "hConst" ? "CONSTRUÇÃO" : "TREINAMENTO"));
    telaDesconhecida("Filas: não achei a seção " + (secao == "hConst" ? "CONSTRUÇÃO" : "TREINAMENTO"));
    return null;
  }
  for (var tent = 0; tent < 6; tent++) {
    esperarListaParar();
    var img = tela();
    var h = achaEmImg(img, secao, [300, 60, 760, 800]);
    if (!h) {
      img.recycle();
      // Depois de resgatar, o jogo bagunça a lista: em vez de ficar subindo e descendo, quem chamou sai e abre de novo
      if (irDaSecao.resgatou) return null;
      if (!rolarAteSecao(secao)) return null;
      continue;
    }
    var outro = achaEmImg(img, secao == "hConst" ? "hTrein" : "hConst", [300, Math.round(h[1]) + 20, 760, 860 - Math.round(h[1])]);
    // Fim da seção = o próximo título de QUALQUER seção (Forjar, eventos...): todo título tem a setinha ^ na direita
    var prox = achaEmImg(img, "chev", [1300, Math.round(h[1]) + 25, 110, Math.max(30, 890 - Math.round(h[1]) - 25)]);
    var fimY = Math.min(outro ? outro[1] : 900, prox ? prox[1] - 10 : 900);
    console.log("Seção " + (secao == "hConst" ? "CONSTRUÇÃO" : "TREINAMENTO") + ": título y=" + Math.round(h[1]) + ", termina em y=" + Math.round(fimY));
    var y0 = Math.round(h[1]) + 15, alt = Math.min(fimY, 890) - y0;
    // 1) Primeiro resgata TODAS as tropas prontas (botão amarelo "Resgatar")
    var resg = achaEmImg(img, "resg", [1150, y0, 250, alt]);
    if (resg) {
      img.recycle();
      log("Resgatando tropas prontas");
      irDaSecao.resgatou++;
      toca(real(resg));
      espera(1500, 2200);
      continue;
    }
    // 2) Depois pega a primeira linha "Inativo" dessa seção
    var outros2 = achaTodos(img, "inat", [650, y0, 380, Math.min(fimY, 890) - y0]);   // só dentro da seção
    img.recycle();
    for (var i = 0; i < outros2.length; i++) if (outros2[i][1] < fimY) return [IR_X, outros2[i][1]];
    if (irDaSecao.resgatou) return null;   // resgatou e não achou o Inativo na hora: sai e abre de novo
    // A seção continua para baixo da tela (não apareceu o próximo título): desce um pouco e olha de novo (1 vez)
    if (!prox && !outro && !irDaSecao.desceu) {
      irDaSecao.desceu = true;
      var xs = 1000 * fator; swipe(xs, 700 * fator, xs + random(-5, 5), 400 * fator, random(1300, 1600)); espera(900, 1300);
      continue;
    }
    return null;
  }
  return null;
}
// ---------------- CONSTRUÇÃO AUTOMÁTICA ----------------
// Martelo com qualquer número menor que o total (0/3, 1/3, 2/3) = tem construtor livre. 3/3 = todos ocupados. Toca no martelo -> "Ir" (fila inativa) -> Aprimorar ->
// confere se os recursos estão brancos (não vermelhos) -> Aprimorar -> Assistência da aliança -> voltar.
function recursosVermelhos() {
  var img = tela(), n = 0;
  for (var y = 495; y < 635; y += 2)
    for (var x = 940; x < 1400; x++) {
      var c = px(img, x, y);
      if (colors.red(c) > 170 && colors.green(c) < 100 && colors.blue(c) < 100) n++;
    }
  img.recycle();
  console.log("Construção: pontos vermelhos nos requisitos = " + n);
  return n > 85;   // testado: com recursos ~41-52 (só o ícone da carne); faltando recurso ~121
}
// Converte "6,23 Mi" / "980K" / "3.892" em número
function valorRecurso(t) {
  if (!t) return null;
  var m = /(\d+(?:[.,]\d+)*)\s*(Mi|M|K|k)?/.exec(String(t).replace(/[Oo]/g, "0"));
  if (!m) return null;
  var num = m[1], mult = 1;
  if (m[2] && /^M/i.test(m[2])) mult = 1e6; else if (m[2]) mult = 1e3;
  if (mult > 1) num = num.replace(/\./g, "").replace(",", ".");   // "6,23" -> 6.23
  else num = num.replace(/[.,]/g, "");                               // "3.892" -> 3892
  var v = parseFloat(num);
  return isNaN(v) ? null : v * mult;
}
var RECS = ["madeira", "carne", "pedra", "ouro"];
// Recursos que eu tenho (barra de cima)
function lerRecursosTopo() {
  var img = tela(), col = { madeira: 425, carne: 592, pedra: 757, ouro: 922 }, r = {};
  RECS.forEach(function (k) { r[k] = valorRecurso(lerTexto(img, [col[k], 8, 80, 34], 3)); });
  img.recycle();
  return r;
}
// Recursos que a construção pede (tela de Aprimorar, linha "Recursos")
function lerRequisitos() {
  var img = tela(), col = { ouro: 948, pedra: 1073, carne: 1204, madeira: 1329 }, r = {};
  RECS.forEach(function (k) { r[k] = valorRecurso(lerTexto(img, [col[k], 492, 68, 100], 3)); });
  img.recycle();
  return r;
}
// O que a última construção pediu e faltou + se já tentou itens. Fica salvo mesmo se parar o bot.
var CONST_PRECISA = store.get("constPrecisa", null);
// Já dá? Compara o que falta com a barra de cima (lida uma vez). Valor que não deu para ler não bloqueia.
function recursosBastam(precisa, tem) {
  if (!precisa) return false;
  for (var i = 0; i < RECS.length; i++) {
    var k = RECS[i];
    if (precisa[k] && (tem[k] === null || tem[k] === undefined || tem[k] < precisa[k])) return false;
  }
  return true;
}
var itensJaTentados = store.get("itensJaTentados", false);
var constDesde = store.get("constDesde", 0);
function salvarConst() {
  if (CONST_PRECISA && !constDesde) constDesde = Date.now();
  if (!CONST_PRECISA) constDesde = 0;
  store.put("constPrecisa", CONST_PRECISA); store.put("itensJaTentados", itensJaTentados); store.put("constDesde", constDesde);
}

// Todos os valores de recurso de um texto, na ordem ("792K 2,97 Mi" -> [792000, 2970000])
function valoresDoTexto(t) {
  var re = /(\d+(?:[.,]\d+)*)\s*(Mi|M|K|k)?/g, m, out = [];
  t = String(t || "").replace(/[Oo]/g, "0");
  while ((m = re.exec(t))) out.push(valorRecurso(m[0]));
  return out;
}
// Tela "Obter mais" -> Uso rápido -> confere se "Adicionar recursos" cobre o "Requerido".
// Devolve "usou", "nao_basta" ou "falhou: ...". Sempre termina de volta na tela de Aprimorar.
function usarItensDeRecurso() {
  var ob = acha("obter");
  if (ob) { toca(ob); espera(1500, 2200); }
  else if (!acha("usor")) return "falhou: sem botão OBTER MAIS";
  var ur = esperaAchar("usor", 5);
  if (!ur) { var x0 = acha("xrec"); if (x0) toca(x0); espera(1000, 1500); return "falhou: a tela de Recursos não abriu"; }
  toca(ur);
  espera(1500, 2200);
  var cancel = esperaAchar("cancel", 5);
  if (!cancel) {
    // Sem a janela de confirmação: no treino o Uso rápido já usa os itens direto (ou não tinha itens).
    // Fecha a tela de Recursos; quem chamou confere se o custo ficou branco.
    var x1 = acha("xrec"); if (x1) { toca(x1); espera(1000, 1500); }
    return "sem_confirmacao";
  }
  var img = tela();
  var req = valoresDoTexto(lerTexto(img, [680, 318, 385, 40], 3));
  var add = valoresDoTexto(lerTexto(img, [680, 362, 385, 40], 3));
  var usop = achaEmImg(img, "usop", [Math.round(cancel[0] / fator), Math.round(cancel[1] / fator) - 40, 700, 80]);
  img.recycle();
  console.log("Uso rápido: requerido " + JSON.stringify(req) + " / adicionar " + JSON.stringify(add));
  var basta = req.length > 0 && req.length == add.length;
  for (var i = 0; basta && i < req.length; i++) if (add[i] === null || req[i] === null || add[i] < req[i]) basta = false;
  if (!basta || !usop) {
    toca(cancel); espera(1000, 1500);
    var x2 = acha("xrec"); if (x2) { toca(x2); espera(1000, 1500); }
    return "nao_basta";
  }
  toca(real(usop));
  espera(2000, 3000);
  var x3 = acha("xrec"); if (x3) { toca(x3); espera(1000, 1500); }   // se a tela de Recursos ainda estiver aberta
  return "usou";
}

function voltarTela() {
  var b = esperaVoltar(3);
  if (b) { toca(b); espera(1200, 1800); }
}
// jaAberta = a tela de filas já está aberta (veio do treino); seguir = se não tiver construção, confere o treino na mesma tela
var FILAS_RES = {};
function construir(jaAberta, seguir) {
  if (!jaAberta) { var lupa = irProMapa(); if (!lupa) return "falhou: sem lupa"; }
  // Se da última vez faltou recurso, só tenta quando a barra de cima mostrar o suficiente (sem tocar em nada)
  // Segurança: se faz mais de 6 h que está esperando (ex.: você aprimorou na mão), confere de novo
  if (CONST_PRECISA && constDesde && Date.now() - constDesde > 6 * 3600000) {
    console.log("Construção: faz 6 h esperando, vou conferir de novo (e os baús)");
    CONST_PRECISA = null; itensJaTentados = false; salvarConst();
  }
  if (CONST_PRECISA) {
    var tem = lerRecursosTopo(), falta = [];
    RECS.forEach(function (k) {
      if (CONST_PRECISA[k] && tem[k] !== null && tem[k] < CONST_PRECISA[k]) falta.push(k);
    });
    console.log("Construção: tenho " + JSON.stringify(tem) + " / preciso " + JSON.stringify(CONST_PRECISA));
    if (falta.length) return "aguardando recursos (falta " + falta.join(", ") + ")";
  }
  var f = jaAberta ? { tipo: "construcao", txt: "", pos: null, forcado: true, jaAberta: true } : abrirFilas("construcao");
  if (!f) {
    // O canto mostra o NAVIO (negociar) quando construção e treino estão todos ocupados
    var imn = tela(), nav = achaEmImg(imn, "navio", [0, 500, 250, 200]);
    imn.recycle();
    if (nav) return "o canto mostra o navio (confiro as filas tocando nele a cada 25 min)";
    return "o ícone de filas não está na tela agora";
  }
  if (f.forcado && !f.jaAberta) { var rf = abrirFilasForcado(); if (rf) return rf; f.tipo = "construcao"; }
  else console.log("Ícone do canto: " + (f.tipo == "construcao" ? "martelo" : "soldado") + " " + f.txt);
  // O ícone mostra o soldado = os construtores estão ocupados (o jogo só mostra o martelo quando tem construtor livre)
  if (f.tipo != "construcao") return "nenhum construtor livre (o ícone mostra o soldado)";
  var m = /(\d)\s*\/\s*(\d)/.exec(f.txt);
  if (m) {
    console.log("Construtores: " + m[1] + "/" + m[2]);
    if (parseInt(m[1], 10) >= parseInt(m[2], 10)) return "todos os construtores ocupados (" + m[1] + "/" + m[2] + ")";
  }
  if (!f.forcado) { fecharLista(); toca(real(f.pos)); espera(1500, 2200); }
  var ir = irDaSecao("hConst");
  if (!ir) {
    var msgC = "nenhum construtor livre (seção CONSTRUÇÃO sem linha Inativo)";
    if (seguir) {
      log("Construção: nada livre, conferindo o treinamento na mesma tela");
      FILAS_RES.treino = treinar(true, false) || "";
      if (acha("chev") || acha("hTrein") || acha("hConst")) voltarTela();
      garantirMapa();
      return msgC;
    }
    if (!jaAberta) voltarTela();
    return msgC;
  }
  toca(real(ir));
  espera(2500, 3500);
  var aprp = esperaAchar("aprp", 6);
  if (!aprp && (acha("hConst") || acha("chev"))) {   // ainda nas filas: o toque no Ir não pegou
    log("Construção: o Ir não respondeu, procurando de novo e tocando");
    var irc = irDaSecao("hConst");
    if (irc) { toca(real(irc)); espera(2500, 3500); aprp = esperaAchar("aprp", 6); }
  }
  if (!aprp) { telaDesconhecida("Construção: depois do Ir não apareceu APRIMORAR"); garantirMapa(); return "falhou: não apareceu APRIMORAR depois do Ir"; }
  toca(aprp);
  espera(1800, 2500);
  // Espera aparecer APRIMORAR (tem recurso) ou OBTER MAIS (falta recurso)
  var aprb = null, obter = null;
  for (var w = 0; w < 12 && !aprb && !obter; w++) {
    var imw = tela();
    aprb = achaEmImg(imw, "aprb"); obter = aprb ? null : achaEmImg(imw, "obter");
    imw.recycle();
    if (!aprb && !obter) sleep(500);
  }
  if (aprb) aprb = real(aprb);
  if (!aprb && !obter) { voltarTela(); garantirMapa(); return "falhou: a tela de aprimorar não abriu"; }

  if (obter || recursosVermelhos()) {
    var pede = lerRequisitos(), ok = RECS.some(function (k) { return pede[k]; });
    console.log("Construção pede: " + JSON.stringify(pede));
    aprb = null;
    // Tenta completar com itens (Uso rápido), uma vez só para essa construção
    if (obter && CFG.usarItens && !itensJaTentados) {
      itensJaTentados = true; salvarConst();
      var ru = usarItensDeRecurso();
      log("Itens de recurso: " + ru);
      if (ru == "sem_confirmacao") { aprb = esperaAchar("aprb", 5); if (aprb && recursosVermelhos()) aprb = null; }
      if (ru == "usou") {
        aprb = esperaAchar("aprb", 5);
        if (!aprb) { CONST_PRECISA = ok ? pede : null; salvarConst(); voltarTela(); garantirMapa(); return "aguardando recursos (usei itens e ainda faltou)"; }
      }
    }
    if (!aprb) {
      CONST_PRECISA = ok ? pede : null;
      salvarConst();
      voltarTela(); garantirMapa();
      return ok ? "aguardando recursos (guardei quanto precisa)" : "sem recursos para aprimorar";
    }
  }
  CONST_PRECISA = null;
  itensJaTentados = false;
  salvarConst();
  log("Aprimorando construção");
  // O jogo às vezes ignora o toque: confere se o APRIMORAR sumiu; se não, toca de novo (até 3 vezes)
  var foi = false;
  for (var ta = 0; ta < 3 && !foi; ta++) {
    if (ta) log("Construção: o APRIMORAR não respondeu, tocando de novo");
    toca(aprb);
    espera(2000, 3000);
    var aindaApr = null;
    for (var j4 = 0; j4 < 3 && !aindaApr; j4++) { aindaApr = acha("aprb"); if (!aindaApr) sleep(400); }
    if (aindaApr && achaVoltar()) aprb = aindaApr; else foi = true;
  }
  if (!foi) { registrarErro("Construção: toquei 3 vezes no APRIMORAR e nada"); voltarTela(); garantirMapa(); return "falhou: toquei 3 vezes no APRIMORAR e a construção não começou"; }
  var as = esperaAchar("assist", 6);
  if (as) { toca(as); espera(1200, 1800); }
  voltarTela();
  garantirMapa();
  return as ? "OK: construção iniciada e assistência pedida" : "construção iniciada (não achei o botão de assistência)";
}

// ---------------- TREINAMENTO AUTOMÁTICO ----------------
var TREINO_PRECISA = store.get("treinoPrecisa", null);
var treinoItensTentados = store.get("treinoItens", false);
var treinoDesde = store.get("treinoDesde", 0);   // desde quando está esperando recurso para treinar
function salvarTreino() {
  if (TREINO_PRECISA && !treinoDesde) treinoDesde = Date.now();
  if (!TREINO_PRECISA) treinoDesde = 0;
  store.put("treinoPrecisa", TREINO_PRECISA); store.put("treinoItens", treinoItensTentados); store.put("treinoDesde", treinoDesde);
}
if (!store.get("migTreino3", false)) {   // a falta guardada às 01:58 veio de um erro (não chegou a conferir os baús): limpa uma vez
  TREINO_PRECISA = null; treinoItensTentados = false; salvarTreino(); store.put("migTreino3", true);
}
if (!store.get("migTreino2", false)) {   // a versão anterior guardou uma falta de recurso errada: limpa uma vez
  TREINO_PRECISA = null; treinoItensTentados = false; salvarTreino(); store.put("migTreino2", true);
}
function custoTreinoVermelho() {
  var img = tela(), n = 0;
  for (var y = 365; y < 440; y += 2)
    for (var x = 1075; x < 1395; x++) {
      var c = px(img, x, y);
      if (colors.red(c) > 170 && colors.green(c) < 100 && colors.blue(c) < 100) n++;
    }
  img.recycle();
  console.log("Treino: pontos vermelhos no custo = " + n);
  return n > 100;   // testado: com recursos 0 a 68 (falso alarme); faltando 146 a 240
}
function lerCustoTreino() {
  var img = tela(), pos = { carne: [1163, 393], madeira: [1316, 393], ouro: [1163, 429], pedra: [1316, 429] }, r = {};
  RECS.forEach(function (k) { r[k] = valorRecurso(lerTexto(img, [pos[k][0], pos[k][1], 95, 34], 3)); });
  img.recycle();
  return r;
}
// Barra de quantidade na tela de treinar: acha a maior quantidade cujo custo fica branco.
var BARRA_Q = { x0: 915, x1: 1300, y: 550 };
function ajustarQuantidade() {
  var lo = 0, hi = 1, achou = -1;
  for (var i = 0; i < 7; i++) {
    var meio = (lo + hi) / 2;
    toca(real([BARRA_Q.x0 + (BARRA_Q.x1 - BARRA_Q.x0) * meio, BARRA_Q.y]));
    espera(500, 800);
    if (custoTreinoVermelho()) hi = meio; else { achou = meio; lo = meio; }
  }
  if (achou < 0.02) return false;
  toca(real([BARRA_Q.x0 + (BARRA_Q.x1 - BARRA_Q.x0) * achou, BARRA_Q.y]));
  espera(500, 800);
  return !custoTreinoVermelho();
}
function treinar(jaAberta, seguir) {
  if (!jaAberta) { var lupa = irProMapa(); if (!lupa) return "falhou: sem lupa"; }
  // Faz 6 h esperando: pode ter juntado mais baús, então abre e tenta de novo (inclusive os itens)
  if (TREINO_PRECISA && treinoDesde && Date.now() - treinoDesde > 6 * 3600000) {
    console.log("Treino: faz 6 h esperando, vou conferir de novo (e os baús)");
    TREINO_PRECISA = null; treinoItensTentados = false; salvarTreino();
  }
  if (TREINO_PRECISA && !CFG.treinarMenos) {   // com "treinar menos" ligado sempre tenta (treina o que der)
    var tem = lerRecursosTopo(), falta = [];
    RECS.forEach(function (k) { if (TREINO_PRECISA[k] && tem[k] !== null && tem[k] < TREINO_PRECISA[k]) falta.push(k); });
    if (falta.length) return "aguardando recursos (falta " + falta.join(", ") + ")";
  }
  var f = jaAberta ? { tipo: "treino", txt: "", pos: null, forcado: true, jaAberta: true } : abrirFilas("treino");
  if (!f) {
    // O canto mostra o NAVIO (negociar) quando construção e treino estão todos ocupados
    var imn = tela(), nav = achaEmImg(imn, "navio", [0, 500, 250, 200]);
    imn.recycle();
    if (nav) return "o canto mostra o navio (confiro as filas tocando nele a cada 25 min)";
    return "o ícone de filas não está na tela agora";
  }
  if (f.forcado && !f.jaAberta) { var rf2 = abrirFilasForcado(); if (rf2) return rf2; f.tipo = "treino"; }
  else console.log("Ícone do canto: " + (f.tipo == "construcao" ? "martelo" : "soldado") + " " + f.txt);
  if (f.tipo != "treino") return "o ícone mostra o martelo: primeiro a construção";
  var m = /(\d)\s*\/\s*(\d)/.exec(f.txt);
  if (m) {
    console.log("Filas de treino: " + m[1] + "/" + m[2]);
    // Cheio (ex.: 4/4) ainda pode ter tropa pronta para RESGATAR: abre e confere mesmo assim
  }
  if (!f.forcado) { fecharLista(); toca(real(f.pos)); espera(1500, 2200); }
  var ir = irDaSecao("hTrein");
  // Painel não abriu (continuamos no mapa): tenta abrir de novo, em vez de desistir
  for (var ro = 0; ro < 2 && !ir && !irDaSecao.resgatou && acha("lupa"); ro++) {
    log("Treino: o painel de filas não abriu, tocando no ícone de novo");
    fecharLista(); toca(real(f.pos)); espera(1700, 2400);
    ir = irDaSecao("hTrein");
  }
  if (irDaSecao.resgatou) treinar.resgatou = (treinar.resgatou || 0) + irDaSecao.resgatou;
  if (!ir && irDaSecao.resgatou) {
    // Resgatou e a lista ficou bagunçada: sai e abre a tela de filas de novo (aí o Inativo aparece certinho)
    log("Resgatei " + irDaSecao.resgatou + ", saindo e abrindo as filas de novo para treinar");
    voltarTela(); espera(1200, 1800);
    abrirFilas.forcarEm["treino"] = 0;   // pode tocar no canto de novo mesmo com outro ícone (ex.: hospital)
    var f2 = abrirFilas("treino");
    if (f2 && f2.forcado) { if (!abrirFilasForcado()) ir = irDaSecao("hTrein"); }
    else if (f2) { fecharLista(); toca(real(f2.pos)); espera(1500, 2200); ir = irDaSecao("hTrein"); }
  }
  if (!ir) {
    var msgT = "nenhuma fila de treino livre (seção TREINAMENTO sem linha Inativo)";
    if (seguir) {
      log("Treino: nada livre, conferindo a construção na mesma tela");
      FILAS_RES["const"] = construir(true, false) || "";
      if (acha("chev") || acha("hTrein") || acha("hConst")) voltarTela();
      garantirMapa();
      return msgT;
    }
    if (!jaAberta) voltarTela();
    return msgT;
  }
  toca(real(ir));
  espera(2500, 3500);
  var tp = esperaAchar("trpop", 6);
  if (!tp && (acha("hTrein") || acha("chev"))) {   // ainda está nas filas: o toque no Ir não pegou. Acha o Ir de novo e toca
    log("Treino: o Ir não respondeu, procurando de novo e tocando");
    var ir2 = irDaSecao("hTrein");
    if (ir2) { toca(real(ir2)); espera(2500, 3500); tp = esperaAchar("trpop", 6); }
  }
  if (!tp) {
    // Print AGORA (antes de voltar ao mapa), para ver onde o Ir levou
    telaDesconhecida("Treino: depois do Ir não apareceu o botão TREINAR");
    garantirMapa(); return "falhou: não apareceu TREINAR no quartel (print em aoe_bot/telas)";
  }
  toca(tp);
  espera(2000, 3000);
  var tb = esperaAchar("treinb", 6);
  if (!tb) { voltarTela(); garantirMapa(); return "falhou: a tela de treinar não abriu"; }
  if (custoTreinoVermelho()) {
    var pede = lerCustoTreino(), ok = RECS.some(function (k) { return pede[k]; });
    console.log("Treino pede: " + JSON.stringify(pede));
    var foi = false;
    if (CFG.treinarMenos) {
      log("Treino: sem recurso para tudo, procurando a quantidade que dá");
      foi = ajustarQuantidade();
      if (foi) tb = esperaAchar("treinb", 3) || tb;
    }
    if (!foi && CFG.usarItensT && !treinoItensTentados) {
      treinoItensTentados = true; salvarTreino();
      toca(tb); espera(1500, 2200);            // abre a tela de Recursos
      var ru = usarItensDeRecurso();
      log("Itens de recurso (treino): " + ru);
      // Sem OBTER MAIS e a tela de treinar sumiu = tinha recurso e o TREINAR já começou o treino
      if (/OBTER MAIS/.test(ru) && !acha("treinb")) {
        TREINO_PRECISA = null; treinoItensTentados = false; salvarTreino();
        sairDasTelas(); garantirMapa();
        return "OK: treino iniciado";
      }
      if (ru == "usou" || ru == "sem_confirmacao") {
        // Os itens cobriram o que faltava: volta para a mesma tela de treinar e toca em TREINAR de novo
        tb = esperaAchar("treinb", 8);
        if (tb && ru == "sem_confirmacao" && custoTreinoVermelho()) tb = null;   // continua faltando: não adianta
        if (tb) {
          log("Treino: itens usados, treinando o máximo");
          toca(tb);
          espera(2000, 3000);
          if (!acha("treinb")) {
            TREINO_PRECISA = null; treinoItensTentados = false; salvarTreino();
            sairDasTelas(); garantirMapa();
            return "OK: treino iniciado (com itens de recurso)";
          }
          // ainda na tela: o jogo pediu mais recurso de novo; fecha o que abriu e segue como "sem recurso"
          var xr = acha("cancel") || acha("xrec"); if (xr) { toca(xr); espera(1000, 1500); }
        }
      }
    }
    if (!foi) {
      TREINO_PRECISA = ok ? pede : null; salvarTreino();
      voltarTela(); garantirMapa();
      return "aguardando recursos para treinar";
    }
  }
  TREINO_PRECISA = null; treinoItensTentados = false; salvarTreino();
  log("Treinando tropas");
  toca(tb);
  espera(2000, 3000);
  // Faltou recurso e o jogo abriu a tela RECURSOS (com USO RÁPIDO): usa os itens e treina, em vez de fechar no X
  if (CFG.usarItensT && acha("usor")) {
    log("Treino: faltou recurso, usando o Uso rápido");
    var ru2 = usarItensDeRecurso();
    log("Itens de recurso (treino): " + ru2);
    var tb2 = esperaAchar("treinb", 8);
    if (tb2 && !custoTreinoVermelho()) {
      toca(tb2); espera(2000, 3000);
      if (!acha("treinb") && !acha("usor")) { sairDasTelas(); garantirMapa(); return "OK: treino iniciado (com itens de recurso)"; }
    }
    var xr2 = acha("cancel") || acha("xrec"); if (xr2) { toca(xr2); espera(1000, 1500); }
    TREINO_PRECISA = lerCustoTreino(); salvarTreino();
    voltarTela(); garantirMapa();
    return "aguardando recursos para treinar (usei os itens e ainda faltou)";
  }
  voltarTela();
  garantirMapa();
  return "OK: treino iniciado";
}

// ---------------- EXPLORAÇÃO: AJUDAR ALIADOS ----------------
var ABA_EXPLORACAO = [1171, 110];
var explProxima = store.get("explProxima", 0);   // quando o jogo libera novas missões (horário de atualização)
function segundosDoTexto(t) {
  var m = /(\d{1,2})\s*[:.]\s*(\d{2})\s*[:.]\s*(\d{2})/.exec(String(t || "").replace(/[Oo]/g, "0"));
  return m ? parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10) : null;
}
// Missão do pergaminho verde: toca nele → ATRIBUIR → Seleção automática → ATRIBUIR (custa 5 de energia)
var pergSemHeroiAte = store.get("pergSemHeroiAte", 0);   // pergaminho sem heróis que cumpram os requisitos: não insiste até essa hora
function pergaminho() {
  if (Date.now() < pergSemHeroiAte) return "";
  var im = tela(), p = achaEmImg(im, "pergam", [392, 150, 1048, 650]);
  im.recycle();
  if (!p) return "";
  toca(real(p));
  espera(1500, 2200);
  im = tela();
  var at = achaEmImg(im, "atrib", [392, 150, 1048, 650]), ab = achaEmImg(im, "abandon", [392, 100, 1048, 600]);
  im.recycle();
  if (ab) {
    // Já está em andamento (aparece ABANDONAR): fecha só esse painel e segue para as outras missões
    var im2 = tela(), xp = achaX(im2); im2.recycle();
    if (xp) toca(real(xp)); else toca(real(p));   // sem X: toca no pergaminho de novo para fechar o painel
    espera(1000, 1500);
    pergSemHeroiAte = Date.now() + 30 * 60000;    // não abre esse de novo por 30 min
    return "pergaminho já em andamento (fechei e sigo para as outras missões)";
  }
  if (!at) return "pergaminho: não apareceu ATRIBUIR";
  toca(real(at));
  espera(1500, 2200);
  if (!esperaAchar("despacho", 5)) return "pergaminho: a tela de despacho não abriu";
  var au = acha("autosel");
  if (au) { toca(au); espera(1200, 1800); }
  var bt = acha("atribb");
  if (!bt) { var x = acha("xdesp"); if (x) { toca(x); espera(800, 1200); } return "pergaminho: sem botão ATRIBUIR"; }
  toca(bt);
  espera(2000, 3000);
  if (acha("despacho")) {
    // Continuou na tela: os requisitos estão em vermelho (faltam heróis) ou falta energia.
    // Fecha no X e volta para o mapa da exploração; não insiste nesse pergaminho pelas próximas 2 h.
    var x2 = acha("xdesp"); if (x2) { toca(x2); espera(800, 1200); }
    pergSemHeroiAte = Date.now() + 2 * 3600000; store.put("pergSemHeroiAte", pergSemHeroiAte);
    return "pergaminho: não deu para atribuir (requisitos em vermelho ou sem energia), tento de novo em 2 h";
  }
  return "pergaminho atribuído";
}
function abrirExploracao() {
  // Depois do AJUDAR o jogo pode voltar sozinho para a tela de Missões: aí não precisa da bússola
  for (var t = 0; t < 6 && !acha("missoes"); t++) {
    var img = tela(), b = achaEmImg(img, "bussola", [100, 640, 160, 120]);
    img.recycle();
    if (b) { toca(real(b)); espera(1500, 2200); break; }
    sleep(1000);
  }
  if (!esperaAchar("missoes", 5)) return false;
  toca(real(ABA_EXPLORACAO));
  espera(1500, 2200);
  return true;
}
// Balãozinho azul: toca nele → Pular → ACALMAR
function semEnergiaNaTela() { return !!acha("semener"); }
function balaoMissao(p) {
  toca(real(p));
  espera(1500, 2200);
  if (semEnergiaNaTela()) return "sem_energia";
  // Abre um painel com o botão IR: toca nele para começar a conversa
  var ir = esperaAchar("irbal", 5);
  if (ir) { toca(ir); espera(1200, 1600); if (semEnergiaNaTela()) return "sem_energia"; espera(600, 1000); }
  // A conversa pode demorar para abrir: até 15 s tocando em Pular (lá em cima) até aparecer o ACALMAR
  var ac = null;
  for (var t = 0; t < 15 && !ac; t++) {
    ac = acha("acalmar");
    if (ac) break;
    var pu = acha("pular");
    if (pu) { toca(pu); espera(1500, 2200); continue; }
    if (t == 3) { var ir2 = acha("irbal"); if (ir2) { toca(ir2); espera(1500, 2000); } }   // o IR não pegou: toca de novo
    sleep(1000);
  }
  if (!ac) { if (semEnergiaNaTela()) return "sem_energia"; registrarErro("Exploração: não apareceu ACALMAR"); return false; }
  toca(ac);
  espera(2000, 3000);
  // Se aparecer mais conversa, pula de novo até voltar para Missões
  for (var i = 0; i < 6 && !acha("missoes"); i++) {
    var p2 = acha("pular");
    if (p2) toca(p2);
    espera(1500, 2000);
  }
  return true;
}
// Coleta as missões já feitas (mãozinha / balãozinho com certinho verde). Não gasta energia.
// Espera a tropa 1 terminar o ataque da missão e começar a voltar (seta verde) ou sumir da lista
function esperarRetornoTropa1Expl() {
  // Espera a tropa 1 voltar das espadas lendo a COLUNA da direita (mesma leitura do "+"/tropa no castelo).
  // Assim segue para a próxima missão assim que ela fica livre, sem esperar os 90s à toa.
  espera(3000, 4000);   // deixa a tropa sair e a coluna atualizar (marchando) antes de começar a conferir
  var fim = Date.now() + 120000;
  while (rodando && Date.now() < fim) {
    if (!acha("lupa")) { sairDasTelas(); garantirMapa(); }
    if (tropa1LivreNoMapa()) { log("Espadas: tropa 1 voltou (livre), seguindo"); return true; }
    dorme(1500);
  }
  log("Espadas: esperei a tropa 1 voltar o tempo máximo, seguindo mesmo assim");
  return true;
}

// Espadas amarelas: toca no círculo → IR → ATACAR → Tropa 1 → MOBILIZAR → aguarda retorno
function acharSwordDinamico() {
  var p = acha("sword");
  if (p) return { pt: p, modo: "acha_padrao" };
  var im = tela();
  var limiares = [0.7, 0.6, 0.5];
  var achado = null;
  for (var i = 0; i < limiares.length; i++) {
    var m = images.findImage(im, T["sword"], { threshold: limiares[i] });
    if (m) {
      achado = {
        pt: real([m.x + T["sword"].getWidth() / 2, m.y + T["sword"].getHeight() / 2]),
        modo: "findImage_" + limiares[i]
      };
      break;
    }
  }
  im.recycle();
  return achado;
}

function espadasMissao(p) {
  if (semEnergiaNaTela()) return "sem_energia";
  var enAtual = energia(true) * CFG.energiaMax;
  if (enAtual > 0 && enAtual < 10) {
    log("Espadas: energia abaixo de 10 (" + Math.round(enAtual) + "), interrompendo");
    return "sem_energia";
  }
  toca(real(p));
  espera(1200, 1700);
  if (semEnergiaNaTela()) return "sem_energia";

  function acharIrDinamico() {
    var pIr = acha("irbal");
    if (pIr) return pIr;
    var imIr = tela();
    var limIr = [0.75, 0.65, 0.55];
    var achadoIr = null;
    for (var k = 0; k < limIr.length; k++) {
      var mIr = images.findImage(imIr, T["irbal"], { threshold: limIr[k] });
      if (mIr) {
        achadoIr = real([mIr.x + T["irbal"].getWidth() / 2, mIr.y + T["irbal"].getHeight() / 2]);
        break;
      }
    }
    imIr.recycle();
    return achadoIr;
  }

  var ir = null;
  for (var w = 0; w < 10 && !ir; w++) {
    ir = acharIrDinamico();
    if (!ir) sleep(500);
  }
  if (ir) { toca(ir); espera(1200, 1600); if (semEnergiaNaTela()) return "sem_energia"; espera(600, 1000); }
  if (semEnergiaNaTela()) return "sem_energia";
  var ir2 = acharIrDinamico();
  if (ir2) { toca(ir2); espera(1500, 2000); }

  var abriuMob = false;
  for (var t = 0; t < 5 && !abriuMob; t++) {
    if (acha("mob")) {
      abriuMob = true;
      break;
    }
    var resAtk = acharSwordDinamico();
    if (!resAtk || !resAtk.pt) {
      console.log("ATACAR tentativa " + (t + 1) + ": sword não encontrado");
      espera(600, 900);
      continue;
    }
    console.log("ATACAR tentativa " + (t + 1) + " (" + resAtk.modo + "): " + JSON.stringify(resAtk.pt));
    toca(resAtk.pt);
    espera(1000, 1400);
    if (semEnergiaNaTela()) return "sem_energia";
    var viuMob = acha("mob") || esperaAchar("mob", 1);
    console.log("ATACAR pos-clique " + (t + 1) + ": mob=" + (viuMob ? "SIM" : "NAO"));
    if (viuMob) {
      abriuMob = true;
      break;
    }
  }

  if (!abriuMob) {
    registrarErro("Exploração: não abriu tela de MOBILIZAR nas espadas");
    return false;
  }

  if (typeof xDoDigito4 === "function" && xDoDigito4() !== null && typeof cardsNoComeco === "function") {
    cardsNoComeco();
    espera(300, 500);
  }
  toca(real(TROPA[1]));
  espera(700, 1000);
  var enPreMob = energia(true) * CFG.energiaMax;
  if (enPreMob > 0 && enPreMob < 10) {
    sairDasTelas(); garantirMapa();
    return "sem_energia";
  }
  var mb = acha("mob");
  if (!mb) { registrarErro("Exploração: botão MOBILIZAR sumiu"); return false; }
  toca(mb);
  espera(1800, 2500);
  if (semEnergiaNaTela()) return "sem_energia";
  var enPosMob = energia(true) * CFG.energiaMax;
  if (enPosMob > 0 && enPosMob < 10) return "sem_energia";

  sairDasTelas();
  garantirMapa();
  esperarRetornoTropa1Expl();
  return true;
}
// Janela "Há múltiplos eventos de exploração concluídos. Resgatar todas de uma vez?":
// marca "Não me lembrar novamente hoje" e toca em RESGATAR TUDO. Devolve true se tratou.
// Tela RECOMPENSAS com o botão CONFIRMAR (pode aparecer ou não depois de resgatar). Só clica se aparecer.
function confirmarRecompensas() {
  var im = tela();
  var p = achaEmImg(im, "confrec", [380, 630, 700, 180]);
  im.recycle();
  if (!p) return false;
  log("Exploração: tela RECOMPENSAS — toco em CONFIRMAR");
  toca(real(p)); espera(900, 1300);
  return true;
}
function resgatarTudoSeAparecer() {
  var im = tela();
  var p = achaEmImg(im, "resgtudo", [560, 480, 680, 280]);   // acha o botão por imagem (rápido, sem OCR)
  im.recycle();
  if (!p) return confirmarRecompensas();   // às vezes já cai direto na tela RECOMPENSAS
  log("Exploração: janela 'Resgatar tudo' — toco em RESGATAR TUDO");
  toca(real(p)); espera(800, 1200);
  confirmarRecompensas();                  // se aparecer a tela RECOMPENSAS/CONFIRMAR, clica (se não, segue)
  return true;
}
function coletarProntas() {
  var n = 0;
  for (var i = 0; i < 8; i++) {
    if (resgatarTudoSeAparecer()) { n++; esperaAchar("missoes", 4); continue; }   // já pode aparecer a janela de "resgatar tudo"
    var im = tela(), R = [392, 150, 1048, 650];
    var p = achaEmImg(im, "maook", R) || achaEmImg(im, "balaook", R) || achaEmImg(im, "pergok", R) || achaEmImg(im, "espadasok", R);
    im.recycle();
    if (!p) break;
    log("Exploração: coletando recompensa");
    toca(real(p));
    espera(2000, 2800);
    if (!esperaAchar("missoes", 4)) {
      if (resgatarTudoSeAparecer()) { n++; esperaAchar("missoes", 4); continue; }   // a janela apareceu depois de tocar
      telaDesconhecida("Exploração: depois de coletar apareceu uma tela que eu não conheço");
      return n;
    }
    n++;
  }
  return n;
}
// A tropa 1 está livre para ATACAR? (lê a coluna de heróis no mapa)
// Livre = no castelo (fora da coluna) ou com barraquinha (parada). Comício/voltando/coletando/andando = ocupada.
// Se não conseguir ler a coluna, deixa seguir (true), para não travar as espadas à toa.
function tropa1LivreNoMapa() {
  // Controle confiável (o mesmo das tribos): se a tropa 1 foi vista num comício há pouco, está ocupada.
  // Não tira a tropa 1 do comício para fazer espadas — espadas podem ser feitas a qualquer hora.
  if (Date.now() < tropa1LivreEm) return false;
  if (Date.now() - t1VoltandoVisto < 30000) return false;   // a coluna a viu voltando há pouco
  var im = tela(), ls = colunaHerois(im); im.recycle();
  if (!ls || !ls.length) return true;
  var t1 = null;
  for (var i = 0; i < ls.length; i++) if (ls[i].t1) t1 = ls[i];
  if (!t1) return true;          // tropa 1 no castelo = livre
  if (t1.tenda) return true;     // barraquinha (parada) = livre
  return false;                  // comício/voltando/coletando/andando = ocupada
}
var RESERVA_EXPL = 0;        // energia que sempre fica sobrando (margem de segurança)
var explPendente = false;     // ficou missão para trás por falta de energia
function exploracao() {
  var lupa = irProMapa();
  if (!lupa) return "falhou: sem lupa";
  fecharLista();
  // Cada missão gasta 5 de energia: calcula quantas dá para fazer agora
  var e = energia(true);
  var pode = Math.max(0, Math.floor((e * CFG.energiaMax - RESERVA_EXPL) / 5 + 0.001));
  var energiaAtual = e * CFG.energiaMax;
  console.log("Exploração: energia inicial " + Math.round(energiaAtual) + " (estimativa: " + pode + " missão(ões))");
  // Abre mesmo sem energia (coletar recompensas não gasta), mas só TENTA missão com no mínimo 10 de energia.
  var falta = energiaAtual < 10;
  if (falta) console.log("Exploração: energia abaixo de 10, só coleto recompensas (missões ficam para depois)");
  var feitas = 0, falhasSeguidas = 0, coletas = 0, pergVisto = !CFG.mPergam, pgRes = "";
  for (var k = 0; k < 50; k++) {
    if (!abrirExploracao()) {   // pode ser o mapa ainda carregando: volta para o mapa e tenta mais uma vez
      sairDasTelas(); garantirMapa(); espera(2000, 3000);
    }
    if (!acha("missoes") && !abrirExploracao()) { sairDasTelas(); garantirMapa(); return "falhou: não abriu Missões → Exploração" + (feitas ? " (fiz " + feitas + ")" : ""); }
    coletas += coletarProntas();
    if (!acha("missoes")) { garantirMapa(); return "falhou: tela desconhecida depois de coletar (print salvo)"; }
    // Prioridade 1: pergaminho verde (são poucos e demoram, então quanto antes atribuir, melhor)
    if (!pergVisto) {
      pergVisto = true;
      if (!falta) {
        pgRes = pergaminho();
        if (/atribuído/.test(pgRes)) feitas++;
        if (pgRes) log("Exploração: " + pgRes);
        if (pgRes && !acha("missoes")) { sairDasTelas(); garantirMapa(); }   // se saiu da Exploração, reabre limpo
        if (pgRes) continue;
      }
    }
    // Prioridade 2: mãozinhas. Prioridade 3: balãozinhos. Prioridade 4: espadas amarelas.
    var im = tela(), R = [392, 150, 1048, 650];
    var mao = CFG.mAjudar ? achaEmImg(im, "mao", R) : null;
    var bal = !mao && CFG.mBalao ? achaEmImg(im, "balao", R) : null;
    var esp = null;
    if (!mao && !bal && CFG.mEspadas) {
      esp = achaEmImg(im, "espadas", R);
      if (!esp && T["espadas"]) {
        var limEsp = [0.75, 0.65, 0.55];
        for (var eIdx = 0; eIdx < limEsp.length; eIdx++) {
          var mEsp = images.findImage(im, T["espadas"], {
            threshold: limEsp[eIdx],
            region: [Math.max(0, R[0]), Math.max(0, R[1]), R[2], R[3]]
          });
          if (mEsp) {
            esp = [mEsp.x + T["espadas"].getWidth() / 2, mEsp.y + T["espadas"].getHeight() / 2];
            break;
          }
        }
      }
    }
    var seg = segundosDoTexto(lerTexto(im, [297, 222, 95, 28], 3));
    im.recycle();
    if ((mao || bal || esp) && falta) { mao = bal = esp = null; }
    if (!mao && !bal && !esp) {
      explPendente = falta;
      var pg = "";
      if (!falta) {
        if (seg !== null) {
          explProxima = Date.now() + (seg + 60) * 1000;
          store.put("explProxima", explProxima);
          console.log("Exploração: próxima atualização em " + Math.round(seg / 60) + " min");
        }
        pg = pgRes;
      }
      voltarTela(); garantirMapa();
      return (feitas ? "OK: fiz " + feitas + " missão(ões)" : (falta ? "tem missão" : "nenhuma missão agora")) + (coletas ? ", coletei " + coletas : "") + (pg ? "; " + pg : "") + (falta ? "; sem energia (espero ter " + (RESERVA_EXPL + 5) + ")" : "");
    }
    if (mao) {
      log("Exploração: ajudando um aliado");
      toca(real(mao));
      espera(1200, 1600);
      if (semEnergiaNaTela()) {
        explPendente = true; sairDasTelas(); garantirMapa();
        return (feitas ? "OK: fiz " + feitas + " missão(ões)" : "tem missão") + "; sem energia (espero ter " + (RESERVA_EXPL + 5) + ")";
      }
      // 1) Na tela de Missões abre um painel "Ajudar aliados" com o botão AJUDAR: ele leva até o castelo do aliado
      var p1 = esperaAchar("ajudarp", 5);
      if (!p1 && acha("missoes")) { log("Exploração: a mãozinha não respondeu, tocando de novo"); toca(real(mao)); espera(1500, 2000); p1 = esperaAchar("ajudarp", 5); }
      if (!p1) { sairDasTelas(); garantirMapa(); return "falhou: não abriu o painel da mãozinha" + (feitas ? " (fiz " + feitas + ")" : ""); }
      log("Exploração: AJUDAR do painel (vai para o castelo do aliado)");
      toca(p1);
      espera(2500, 3500);
      // Se ainda está na tela de Missões com o painel, o toque não pegou: toca de novo (até 2 vezes)
      for (var rp = 0; rp < 2 && acha("missoes"); rp++) {
        var p1b = acha("ajudarp");
        if (!p1b) break;
        log("Exploração: o AJUDAR do painel não respondeu, tocando de novo");
        toca(p1b);
        espera(2500, 3500);
      }
      // 2) No castelo do aliado aparece REFORÇAR / REFORÇAR AGRUPAMENTO / AJUDAR (5 de energia): toca no AJUDAR
      var p2 = null;
      for (var q = 0; q < 10 && !p2; q++) {
        if (!acha("missoes")) p2 = acha("ajudar");
        if (!p2) sleep(800);
      }
      if (!p2) { registrarErro("Exploração: no castelo do aliado não achei o AJUDAR"); sairDasTelas(); garantirMapa(); return "falhou: não apareceu o AJUDAR no castelo do aliado" + (feitas ? " (fiz " + feitas + ")" : ""); }
      toca(p2);
      espera(2000, 3000);
      if (semEnergiaNaTela()) {
        explPendente = true; sairDasTelas(); garantirMapa();
        return (feitas ? "OK: fiz " + feitas + " missão(ões)" : "tem missão") + "; sem energia (espero ter " + (RESERVA_EXPL + 5) + ")";
      }
      log("Exploração: ajudei o aliado");
    } else if (bal) {
      log("Exploração: missão do balãozinho");
      var rb = balaoMissao(bal);
      if (rb == "sem_energia") {
        explPendente = true;
        log("Exploração: o jogo disse Energia insuficiente");
        sairDasTelas(); garantirMapa();
        return (feitas ? "OK: fiz " + feitas + " missão(ões)" : "tem missão") + (coletas ? ", coletei " + coletas : "") + "; sem energia (espero ter " + (RESERVA_EXPL + 5) + ")";
      }
      if (!rb) { sairDasTelas(); garantirMapa(); return "falhou: não apareceu ACALMAR" + (feitas ? " (fiz " + feitas + ")" : ""); }
    } else {
      // Espadas amarelas é a ÚNICA missão que usa tropa (a tropa 1). Só faz se ela estiver livre;
      // se estiver ocupada (ex.: num comício), deixa para depois e faz as outras missões.
      if (!tropa1LivreNoMapa()) {
        explPendente = true;
        log("Exploração: espadas amarelas, mas a tropa 1 está ocupada (ex.: comício). Deixo para depois.");
        sairDasTelas(); garantirMapa();
        return (feitas ? "OK: fiz " + feitas + " missão(ões)" : "tem missão") + (coletas ? ", coletei " + coletas : "") + "; espadas: tropa 1 ocupada, deixo para depois";
      }
      log("Exploração: missão das espadas amarelas");
      var re = espadasMissao(esp);
      if (re == "sem_energia") {
        explPendente = true;
        log("Exploração: o jogo disse Energia insuficiente");
        sairDasTelas(); garantirMapa();
        return (feitas ? "OK: fiz " + feitas + " missão(ões)" : "tem missão") + (coletas ? ", coletei " + coletas : "") + "; sem energia (espero ter " + (RESERVA_EXPL + 5) + ")";
      }
      if (!re) {
        falhasSeguidas++;
        log("Exploração: falha pontual na missão das espadas (" + falhasSeguidas + "/4), tentando próxima");
        sairDasTelas(); garantirMapa();
        if (falhasSeguidas >= 4) return "falhou: erro na missão das espadas" + (feitas ? " (fiz " + feitas + ")" : "");
        continue;
      }
      falhasSeguidas = 0;
      }
      feitas++;
  }
  garantirMapa();
  return "OK: fiz " + feitas + " missão(ões)";
}

// ---------------- AJUDA DA ALIANÇA ----------------
// Quadradinho azul com as mãozinhas em cima do ícone da Aliança = alguém pediu ajuda
// Volta (setinha de cima) até chegar na tela principal, onde fica a lupa. No máximo 4 vezes.
// Sai de um painel que não tem setinha nem X (ex.: painel da Batalha Automática):
// usa o "voltar" do Android (app novo); se não der, o caminho normal de sair das telas
// (app antigo não tem o voltar do Android: aí devolve false)
function voltarSeguro() { try { return typeof voltarAndroid == "function" && !!voltarAndroid(); } catch (e) { return false; } }
function sairPainel() {
  for (var i = 0; i < 3; i++) {
    if (acha("lupa")) return true;
    if (!voltarSeguro()) break;
    espera(1200, 1700);
  }
  sairDasTelas(); garantirMapa();
  return !!acha("lupa");
}

function sairDasTelas() {
  var cantoTentado = 0;
  for (var i = 0; i < 6; i++) {
    if (acha("lupa")) return true;
    var pu = acha("pular");                  // presa numa conversa da exploração
    if (pu) { toca(pu); espera(1500, 2000); continue; }
    if (acha("mob")) { fecharTropas(); continue; }   // presa na tela de escolher tropa (MOBILIZAR)
    // Tela desconhecida: 1º a setinha de voltar, 2º o X (despacho, ofertas, promoções). Nunca toca em COMPRAR.
    var b = esperaVoltar(2);
    if (!b) {
      var imx = tela(), xx = achaX(imx); imx.recycle();
      if (xx) { log("Fechei uma janela no X"); toca(real(xx)); espera(1200, 1700); continue; }
    }
    if (!b) {
      if (acha("mapa")) return false;          // está na cidade: quem chamou toca no mapa
      // No mapa com a lista de comícios aberta (ela tampa a lupa): fecha a lista, não toca no canto (lá é o perfil)
      var imL = tela(), listaA = listaAberta(imL), hornV = achaHorn(imL);
      imL.recycle();
      if (listaA) { abrirLista.fechar(); espera(1000, 1500); continue; }
      if (hornV) return false;                 // está no mapa (o berrante aparece): não toca no canto
      // Não reconheci a setinha: tenta o "voltar" do Android (app novo) antes de tocar no canto
      if (cantoTentado == 0 && voltarSeguro()) { log("Usei o voltar do Android"); cantoTentado++; espera(1300, 1800); continue; }
      // Senão toca no canto de cima à esquerda, onde fica o "voltar" nas telas do jogo
      if (cantoTentado >= 3) return false;
      cantoTentado++;
      telaDesconhecida("não achei a lupa nem a setinha de voltar; toquei no canto de cima (voltar)");
      log("Não achei a setinha de voltar: tocando no canto de cima à esquerda");
      toca(real([66, 30]));
      espera(1500, 2000);
      continue;
    }
    toca(b);
    espera(1300, 1900);
  }
  return !!acha("lupa");
}
function ajudaAlianca() {
  function achaPedido() {
    var img = tela(), p = achaEmImg(img, "pedido", [820, 680, 380, 180]);
    img.recycle();
    return p;
  }
  var p = achaPedido();
  if (!p) return "";                         // ninguém pedindo: não toca em nada
  fecharLista();
  espera(800, 1200);
  p = achaPedido();                          // confere de novo depois de fechar a lista de comícios
  if (!p) return "";
  // Ícone da Aliança logo abaixo do quadradinho. Se o jogo não responder ao toque, tenta mais uma vez.
  var tela1 = null;
  for (var tent = 0; tent < 2 && !tela1; tent++) {
    if (tent) { p = achaPedido(); if (!p) break; log("Ajuda da aliança: a tela não abriu, tocando de novo"); }
    toca(real([p[0], p[1] + 70]));
    espera(1800, 2500);
    for (var i = 0; i < 10 && !tela1; i++) {   // espera a Aliança (ou, se o jogo abrir direto, a Assistência)
      if (acha("assist")) tela1 = "assist";
      else if (acha("alianca")) tela1 = "alianca";
      else sleep(500);
    }
  }
  if (!tela1) { registrarErro("Ajuda da aliança: a tela da Aliança não abriu"); garantirMapa(); return "falhou: a tela da Aliança não abriu (print salvo)"; }
  if (tela1 == "alianca") {
    var a = esperaAchar("ajudaal", 3);
    if (!a) { registrarErro("Ajuda da aliança: sem botão AJUDA"); voltarTela(); garantirMapa(); return "falhou: não achei o botão AJUDA"; }
    toca(a);
    espera(2000, 2800);
  }
  // Espera até 8 s pelo botão AJUDAR TODOS (a tela pode demorar para carregar a lista)
  var b = null, r = "ninguém para ajudar";
  for (var j = 0; j < 16 && !b; j++) { b = acha("ajtodos"); if (!b) sleep(500); }
  if (!b && !acha("assist") && acha("alianca")) {
    // Continua na tela da Aliança: o toque no AJUDA não pegou. Toca de novo.
    var a2 = acha("ajudaal");
    if (a2) {
      log("Ajuda da aliança: o botão AJUDA não respondeu, tocando de novo");
      toca(a2); espera(2000, 2800);
      for (var j2 = 0; j2 < 16 && !b; j2++) { b = acha("ajtodos"); if (!b) sleep(500); }
    }
  }
  if (b) {
    // O jogo às vezes ignora o toque: confere se o AJUDAR TODOS sumiu; se não, toca de novo (até 3 vezes)
    for (var tt = 0; tt < 3 && b; tt++) {
      if (tt) log("Ajuda da aliança: o AJUDAR TODOS não respondeu, tocando de novo");
      toca(b); espera(1800, 2500);
      b = null;
      for (var j3 = 0; j3 < 4 && !b; j3++) { b = acha("ajtodos"); if (!b) sleep(400); }
    }
    if (!b) r = "OK: ajudei todos";
    else { registrarErro("Ajuda da aliança: toquei 3 vezes no AJUDAR TODOS e os pedidos continuaram"); r = "falhou: toquei no AJUDAR TODOS 3 vezes e os pedidos continuaram (print salvo)"; }
  }
  else if (!acha("assist")) registrarErro("Ajuda da aliança: não vi a Assistência nem o AJUDAR TODOS");
  sairDasTelas();                            // Assistência → Aliança → jogo
  garantirMapa();
  return r;
}

// ---------------- JOGO NA FRENTE? ----------------
// Fora do jogo o bot não toca em nada. Se ficar 20 min fora com o bot ligado, zera o volume e abre o jogo.
var JOGO = "com.proximabeta.aoemobile";
var foraDesde = 0;
function noJogo() {
  var pk = ""; try { pk = String(currentPackage() || ""); } catch (e) {}
  if (!pk || pk.indexOf("aoemobile") >= 0) return true;
  // App antigo: ele confunde os pop-ups do bot com o app na frente. Só confia no nome do próprio app no app novo.
  if (pk.indexOf("reigames") >= 0 && !bolha.getX) return true;
  return false;
}
function abrirJogo(motivo) {
  log(motivo + ": zerando o volume e abrindo o jogo");
  try { device.mudo(); } catch (e) { console.log("(o app ainda não sabe zerar o volume: atualize o app)"); }
  try { app.launch(JOGO); } catch (e) { log("Não consegui abrir o jogo: " + e); }
  // Espera o jogo carregar (até 3 min). Se aparecer erro de conexão, toca em TENTAR DE NOVO.
  var fimJ = Date.now() + 180000;
  dorme(15000);
  while (Date.now() < fimJ) {
    var ij = tela(), ok = achaEmImg(ij, "lupa") || achaEmImg(ij, "mapa", [0, 650, 300, 250]), tj = achaEmImg(ij, "tentar", [400, 500, 640, 260]);
    ij.recycle();
    if (ok) { log("Jogo aberto"); garantirMapa(); return; }
    if (tj) { log("Erro de conexão do jogo: toquei em TENTAR DE NOVO"); toca(real(tj)); dorme(10000); continue; }
    // Promoções/avisos que aparecem ao abrir o jogo: fecha no X (ou Pular/voltar)
    var ix = tela(), xa = achaX(ix);
    ix.recycle();
    if (xa) { log("Fechei uma janela de oferta/aviso ao abrir o jogo (X)"); toca(real(xa)); dorme(2500); continue; }
    // Se já passou do carregamento inicial e está preso em tela interna (ex.: Aliança), tenta sair
    if (Date.now() > fimJ - 145000) {
      var bVoltar = esperaVoltar(1);
      if (bVoltar) { toca(bVoltar); dorme(1500); continue; }
      if (voltarSeguro()) { dorme(1500); continue; }
    }
    dorme(5000);
  }
  log("O jogo não terminou de abrir em 3 min, sigo assim mesmo");
  garantirMapa();
}
function vigiaJogo() {
  if (noJogo()) { if (foraDesde) log("De volta ao jogo"); foraDesde = 0; return true; }
  if (!foraDesde) { foraDesde = Date.now(); log("Fora do jogo: pausei as tarefas (abro o jogo sozinho em 20 min)"); }
  var min = (Date.now() - foraDesde) / 60000;
  status("Fora do jogo há " + Math.floor(min) + " min (abro o jogo em 20)");
  if (min >= 20) { abrirJogo("Fora do jogo há 20 min"); foraDesde = 0; }
  return false;
}

// ---------------- LOOP PRINCIPAL ----------------
var capturaOk = false;
function bot() {
  try {
    acordarTela();   // Play (inclusive pelo painel) com o tablet apagado: liga a tela antes de tudo
    posicionarBolha();
    if (!auto.service) {
      log("Ative a Acessibilidade do AutoX! Abrindo as configurações...");
      try { app.startActivity({ action: "android.settings.ACCESSIBILITY_SETTINGS" }); } catch (e) {}
      throw "Acessibilidade desligada";
    }
    // Pede a captura de tela ANTES de abrir o jogo. Se abrir o jogo antes, o abrirJogo tenta
    // capturar sem a projeção pronta (ainda mais num reload) e nunca reconhece a lupa/mapa.
    if (!capturaOk) {
      capturaOk = requestScreenCapture(true);
      if (!capturaOk) throw "sem permissão de captura de tela";
      sleep(1500);
    }
    AREA = null;   // recomputa a área do jogo com um frame novo (evita ficar com uma área travada de um frame ruim)
    // Jogo fechado (ou outro app na frente) ao ligar o bot: zera o volume e abre o jogo na hora
    if (!noJogo()) abrirJogo("O jogo não está aberto");
    else { status("Começando em 5 segundos..."); dorme(5000); }
    device.keepScreenOn();
    // Energia do perfil e recursos da cidade: 1x por dia de verdade. Se o arquivo já tem a data de
    // hoje marcada (já coletou/verificou hoje), NÃO tenta de novo hoje — só amanhã. Não apaga a marca ao ligar.
    var rodar = function (nome, fn) {
      var r;
      TAREFA = nome; PASSOS = [];
      try { r = fn(); }
      catch (err) { if (!rodando || /ParadoException/.test(String(err))) throw err; r = "falhou: erro: " + err; }
      if (r.indexOf("falhou") == 0 && !noJogo()) r = "pausado: o jogo não está na frente";   // não conta como falha
      log(nome + ": " + r);
      if (r.indexOf("falhou") == 0) { falhas++; registrarErro(nome + ": " + r); }
      else if (r.indexOf("pausado") != 0) falhas = 0;
      TAREFA = "esperando a próxima tarefa";
      return r;
    };
    // ---- Olhar a tela quase em tempo real (só olha, não toca em nada) ----
    // A cada ~10 s, na tela principal: pedido de ajuda, herói livre para farmar, martelo/soldado no canto.
    // Se a tarefa foi chamada pelo sinal e não conseguiu, aquele sinal fica ignorado por 15 min (não fica repetindo).
    var farmVistoLivre = 0;
    var proxSinais = 0, sinalEm = { ajuda: 0, farm: 0, cons: 0, treino: 0, recursos: 0 }, porSinal = {};
    var olharSinais = function () {
      var t = Date.now(), vi = [];
      var img = tela();
      if (!achaEmImg(img, "lupa") && !achaHorn(img)) { img.recycle(); return false; }   // não está na tela principal
      // Ajuda da aliança NÃO entra aqui: alguém pede toda hora. Fica no horário fixo (a cada 10 min).
      if (CFG.farmar && t >= sinalEm.farm && t >= proxFarm - (CFG.intervaloFarm - 2) * 60000) {   // não logo depois de um farm
        var col = contaNaColuna(img, "handp"), reg = [1200, 90, 240, 620], fc = farmNaColuna(img);
        // 3 coletando de 4 só conta se tiver herói com barraquinha ou se uma tropa de farm está no castelo
        // (não aparece na coluna). Voltando com recurso (setinha) não conta. A tropa 1 (herói escolhido) fica de fora.
        if (fc) col = fc.coletando;
        var vLivre = fc ? fc.livre : (col < totalFarm() && (achaEmImg(img, "tentp", reg) || achaEmImg(img, "plus", reg)));
        farmVistoLivre = vLivre ? farmVistoLivre + 1 : 0;   // só vale se viu livre em 2 olhadas seguidas (~10 s)
        if (vLivre && farmVistoLivre >= 2) {
          farmVistoLivre = 0;
          proxFarm = 0; porSinal.farm = true; sinalEm.farm = t + 180000; vi.push("tropa livre para farmar (" + col + " de " + totalFarm() + " coletando)");
        }
      }
      var ham = achaEmImg(img, "ham", [30, 530, 140, 140]), sold = ham ? null : achaEmImg(img, "sold", [30, 530, 140, 140]);
      img.recycle();
      if (ham && CFG.construir && !CONST_PRECISA && t >= sinalEm.cons) {
        proxConst = 0; porSinal.cons = true; sinalEm.cons = t + 180000; vi.push("martelo no canto (construtor livre)");
      }
      if (sold && CFG.treinar && (!TREINO_PRECISA || CFG.treinarMenos) && t >= sinalEm.treino) {
        proxTreino = 0; porSinal.treino = true; sinalEm.treino = t + 180000; vi.push("soldado no canto (fila de treino livre)");
      }
      // Esperando recurso (construção/treino): a cada 2 min só LÊ a barra de cima. Quando bastar, vai fazer.
      if ((CONST_PRECISA && CFG.construir || TREINO_PRECISA && CFG.treinar && !CFG.treinarMenos) && t >= sinalEm.recursos) {
        sinalEm.recursos = t + 120000;
        var tem = lerRecursosTopo();
        if (CONST_PRECISA && CFG.construir && recursosBastam(CONST_PRECISA, tem)) { proxConst = 0; vi.push("já tem recurso para a construção"); }
        if (TREINO_PRECISA && CFG.treinar && recursosBastam(TREINO_PRECISA, tem)) { proxTreino = 0; vi.push("já tem recurso para o treino"); }
      }
      if (!vi.length) return false;
      log("Vi na tela: " + vi.join("; ") + ". Indo agora");
      return true;
    };
    // Chamada pelo sinal e não deu certo: ignora aquele sinal por 15 min
    var depoisDoSinal = function (qual, r, ok) {
      if (!porSinal[qual]) return;
      porSinal[qual] = false;
      var mins = qual == "treino" ? 5 : 15;   // treino: o soldado volta a valer mais rápido (ex.: depois de resgatar)
      if (!ok) { sinalEm[qual] = Date.now() + mins * 60000; console.log("(sinal de " + qual + " ignorado por " + mins + " min: " + r + ")"); }
    };
    var falhas = 0, proxTribos = 0, proxFarm = 0, proxConst = 0, proxTreino = 0, proxExpl = 0, proxEnergiaExpl = 0, proxAjuda = 0, proxAvisoTribos = 0, missoesVazias = false, proxPatrulha = 0;
    while (rodando) {
      acordarTela();   // se o tablet estiver com a tela apagada, liga antes de qualquer coisa
      if (!vigiaJogo()) { dorme(10000); continue; }
      var agoraMs = Date.now();
      // Ordem: comícios → farm → construção → ajuda → energia do perfil → treino → MISSÕES → tribos (missões em penúltimo, tribos por último; tribos só pegam a energia que sobrar)
      if (CFG.comicios) vigiarComicio(rodar);
      if (rodando && CFG.comicios) vigiarComicio(rodar);   // confere o berrante entre uma tarefa e outra
      if (rodando && CFG.farmar && Date.now() >= proxFarm) {
        var rf = rodar("Farm", farm) || "";
        depoisDoSinal("farm", rf, /enviei|foi coletar|OK/i.test(rf) && !/^falhou/.test(rf));
        proxFarm = Date.now() + Math.max(3, CFG.intervaloFarm + random(-2, 2)) * 60000;
      }
      if (rodando && CFG.comicios) vigiarComicio(rodar);   // confere o berrante entre uma tarefa e outra
      FILAS_RES = {};
      treinar.resgatou = 0;
      var constAgora = false;
      if (rodando && CFG.construir && Date.now() >= proxConst) {
        constAgora = true;
        // Uma abertura só: se não tiver construção livre, já confere o treino na mesma tela
        var rc = rodar("Construção", function () { return construir(false, CFG.treinar); }) || "";
        depoisDoSinal("cons", rc, /^OK/.test(rc));
        if (/^OK|primeiro a construção/.test(rc) || /soldado/.test(rc)) proxTreino = 0;   // ícone pode ter virado soldado: confere o treino já
        // "sem recursos" sem conseguir ler os valores = espera o tempo longo.
        // "aguardando recursos" = só olha a barra de cima no intervalo normal (sem tocar em nada).
        var adia = rc.indexOf("sem recursos") == 0 ? CFG.adiarConst : CFG.intervaloConst;
        proxConst = Date.now() + Math.max(3, adia) * 60000;
        if (rc.indexOf("sem recursos") == 0) log("Construção: sem recursos, tento de novo em " + adia + " min");
      }
      if (rodando && CFG.comicios) vigiarComicio(rodar);   // confere o berrante entre uma tarefa e outra
      if (rodando && CFG.ajudaAlianca && Date.now() >= proxAjuda) {
        proxAjuda = Date.now() + 10 * 60000;
        TAREFA = "Ajuda da aliança"; PASSOS = [];
        var ra = ajudaAlianca();
        if (ra) log("Ajuda da aliança: " + ra);
        TAREFA = "esperando a próxima tarefa";
      }
      if (rodando && CFG.energiaPerfil) {
        TAREFA = "Energia do perfil"; PASSOS = [];
        var rep = verificarEnergiaPerfilDiaria();
        if (rep) log("Energia do perfil: " + rep);
        TAREFA = "esperando a próxima tarefa";
      }
      if (rodando && CFG.coletarRecursos) {
        TAREFA = "Recursos da cidade"; PASSOS = [];
        var rec = coletarRecursosDiario();
        if (rec) log("Recursos da cidade: " + rec);
        TAREFA = "esperando a próxima tarefa";
      }
      if (rodando && CFG.comicios) vigiarComicio(rodar);   // confere o berrante entre uma tarefa e outra
      if (rodando && CFG.treinar && (Date.now() >= proxTreino || FILAS_RES.treino !== undefined)) {
        // Treina uma fila por vez: com 2 livres faz o procedimento 2 vezes (para se faltar recurso)
        var rt;
        if (FILAS_RES.treino !== undefined) {
          rt = FILAS_RES.treino; log("Treino: " + rt);   // já conferido na mesma abertura da construção
        } else {
          treinar.resgatou = 0;
          rt = rodar("Treino", function () { return treinar(false, CFG.construir && !constAgora); }) || "";
        }
        depoisDoSinal("treino", rt, /^OK/.test(rt) || treinar.resgatou > 0);
        // Treinou uma: volta nas filas para ver se tem outra livre (até ver que está tudo treinando)
        for (var kt = 0; kt < 3 && rodando && /^OK/.test(rt); kt++) {
          if (CFG.comicios) vigiarComicio(rodar);
          abrirFilas.forcarEm["treino"] = 0;   // pode tocar no canto mesmo com outro ícone (hospital, evento...)
          log("Treino: conferindo se tem outra fila livre");
          rt = rodar("Treino", treinar) || "";
        }
        if (/martelo/.test(rt)) proxConst = 0;   // ícone do martelo: a construção vem primeiro
        if (FILAS_RES["const"] !== undefined) {   // a construção foi conferida na mesma abertura do treino
          var rc2 = FILAS_RES["const"]; log("Construção: " + rc2);
          if (/^OK/.test(rc2)) proxTreino = 0;
          proxConst = Date.now() + Math.max(3, rc2.indexOf("sem recursos") == 0 ? CFG.adiarConst : CFG.intervaloConst) * 60000;
        }
        proxTreino = Date.now() + Math.max(3, CFG.intervaloTreino) * 60000;
        // Resgatou mas não conseguiu treinar agora: tenta de novo em 1 min (não espera os 30 min)
        if (treinar.resgatou > 0 && !/^OK/.test(rt) && !/aguardando|sem recursos/.test(rt)) {
          proxTreino = Date.now() + 60000; abrirFilas.forcarEm["treino"] = 0;   // na volta, toca no canto mesmo com outro ícone
          console.log("(resgatei tropas: treino de novo em 1 min)");
        }
      }
      // Ficou missão sem fazer por falta de energia: a cada 5 min só OLHA a energia (sem tocar em nada).
      // Quando der para mais uma missão (5 + a margem de 5), volta lá e faz.
      if (rodando && CFG.comicios) vigiarComicio(rodar);   // confere o berrante entre uma tarefa e outra
      if (rodando && CFG.explorar && explPendente && Date.now() < proxExpl && Date.now() >= proxEnergiaExpl) {
        proxEnergiaExpl = Date.now() + 5 * 60000;
        if (acha("lupa")) {
          var en = energia(true) * CFG.energiaMax;
          if (en >= 10) { log("Exploração: energia " + Math.round(en) + ", voltando às missões"); proxExpl = 0; }
        }
      }
      if (rodando && CFG.comicios) vigiarComicio(rodar);   // confere o berrante entre uma tarefa e outra
      if (rodando && CFG.explorar && Date.now() >= proxExpl) {
        var rx = rodar("Exploração", exploracao) || "";
        // Só considero "sem missão" quando a exploração CONFIRMA isso. Falha, "sem energia" ou "tropa 1 ocupada" = ainda há missão (não libera as tribos).
        missoesVazias = !/sem energia|tropa 1 ocupada|falhou/i.test(rx);
        // Volta no horário de atualização do jogo (lido na tela); se não conseguiu ler ou falhou, tenta de novo em 15 min
        if (/sem energia/.test(rx)) proxExpl = explProxima > Date.now() ? explProxima : Date.now() + 60 * 60000;
        else if (/tropa 1 ocupada/.test(rx)) proxExpl = Date.now() + 10 * 60000;   // tropa 1 num comício: volta logo para fazer as espadas
        else if (/falhou/.test(rx)) proxExpl = Date.now() + 3 * 60000;   // falhou ao abrir as missões: tenta de novo em 3 min (não vai pras tribos)
        else proxExpl = explProxima > Date.now() ? explProxima : Date.now() + 15 * 60000;
      }
      // Patrulhas (bolinhas roxas): última das missões da Exploração, antes das tribos. Coleta concluídas sempre; mandar nova gasta 5 de energia (checado dentro).
      if (rodando && CFG.explorar && CFG.mPatrulha && Date.now() >= proxPatrulha && missoesVazias) {
        TAREFA = "Patrulhas"; PASSOS = [];
        var rpa = rodar("Patrulhas", explorarPatrulhas) || "";
        if (rpa) log("Patrulhas: " + rpa);
        proxPatrulha = Date.now() + 10 * 60000;   // patrulhas demoram: reconfere em ~10 min
        TAREFA = "esperando a próxima tarefa";
      }
      // Tribos por último: só ataca quando não há missão pendente. As missões voltam no horário de atualização
      // que o bot leu e guardou (explProxima); não fica re-verificando toda hora.
      if (rodando && CFG.tribos && Date.now() >= proxTribos) {
        if (CFG.explorar && !missoesVazias) {
          // Só ataco as tribos depois que a exploração CONFIRMAR que não há missão. Pendente ou falha = espera.
          if (Date.now() >= proxAvisoTribos) { log("Tribos: em espera (ainda não confirmei que não há missão)"); proxAvisoTribos = Date.now() + 10 * 60000; }
        } else {
          rodar("Tribos", cacadaTribos);
          proxTribos = Date.now() + Math.max(3, CFG.intervalo + random(-3, 3)) * 60000;
        }
      }

      if (CFG.teste) { log("Modo teste: parando"); break; }
      if (falhas >= MAX_FALHAS) {
        log("Falhou " + falhas + " vezes seguidas. Parei por segurança.");
        device.vibrate(2000);
        break;
      }
      var prox = Math.min(CFG.tribos ? proxTribos : Infinity, CFG.farmar ? proxFarm : Infinity, CFG.construir ? proxConst : Infinity, CFG.treinar ? proxTreino : Infinity, CFG.explorar ? proxExpl : Infinity, CFG.ajudaAlianca ? proxAjuda : Infinity, CFG.explorar && explPendente ? proxEnergiaExpl : Infinity);
      if (prox === Infinity) prox = Date.now() + 60000;
      var min = Math.max(1, Math.round((prox - Date.now()) / 60000));
      status("Próxima conferência em " + min + " min" + (CFG.comicios ? " (vigiando comícios)" : ""));
      // Enquanto espera, fica vigiando o berrante em tempo real
      while (rodando && Date.now() < prox) {
        if (!vigiaJogo()) { dorme(10000); continue; }
        if (CFG.comicios) vigiarComicio(rodar);
        else garantirMapa();
        if (rodando && Date.now() >= proxSinais) {
          proxSinais = Date.now() + 10000;
          if (olharSinais()) break;   // apareceu algo para fazer: sai da espera e faz agora
        }
        dorme(Math.min(CFG.comicios ? CFG.vigiaSeg * 1000 : 10000, Math.max(1000, prox - Date.now())));
      }
    }
  } catch (e) {
    // "ParadoException: parado" = você tocou em PARAR (ou importou/atualizou o script). Não é erro.
    if (/ParadoException/.test(String(e))) console.log("Bot parado pelo botão PARAR");
    else if (rodando) { log("Erro: " + e); registrarErro("Erro geral: " + e); }
  } finally {
    rodando = false;
    try { device.cancelKeepingAwake(); } catch (e) {}
    status("Parado");
    atualizarBolha();
  }
}
var DIA_ENERGIA_PERFIL_KEY = "diaEnergiaPerfil";   // guarda a data (AAAA-MM-DD) do último dia já resolvido
var DIA_RECURSOS_KEY = "diaRecursosCidade";   // coleta diária dos recursos da cidade
var POS_RECURSOS = { castelo: [82, 815], bolinha: [1297, 744] };   // castelo = entrar na cidade; bolinha = coletar (canto inf direito)
function dataDeHoje() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
// "Dia de jogo" da energia do perfil: vira às 21h. Antes das 21h ainda conta como o período que começou ontem às 21h.
function diaJogo() { var d = new Date(); if (d.getHours() < 21) d = new Date(d.getTime() - 86400000); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
var INTERVALO_ENERGIA_PERFIL_MS = 24 * 60 * 60 * 1000;

var ENERGIA_PERFIL_POS = {
  // Medido nos prints do aparelho (escala 1440x900):
  avatar: [68, 61],              // centro do avatar do governante na tela inicial/mapa
  bolinhaAvatar: [95, 21],       // diamante vermelho no canto superior direito do avatar
  maisEnergia: [1369, 241],      // botão "+" ao lado de Energia em INFORMAÇÕES DE GOVERNANTE
  pontoMaisEnergia: [1392, 224], // pontinho vermelho no canto superior direito do "+"
  resgatarUsar: [1106, 351],     // botão "Resgatar e usar" (1/1) em SUPRIMENTOS DE ENERGIA
  xSuprimentos: [1339, 98],      // "X" no canto superior direito de SUPRIMENTOS DE ENERGIA
  voltarPerfil: [76, 33]         // setinha "<-" em INFORMAÇÕES DE GOVERNANTE
};

function acharVermelho(img, reg) {
  var sx = 0, sy = 0, n = 0;
  for (var y = reg[1]; y < reg[1] + reg[3]; y += 2) {
    for (var x = reg[0]; x < reg[0] + reg[2]; x += 2) {
      var xx = Math.max(0, Math.min(1439, Math.round(x))), yy = Math.max(0, Math.min(899, Math.round(y)));
      var c = px(img, xx, yy);
      if (colors.red(c) > 175 && colors.green(c) < 85 && colors.blue(c) < 85) { sx += xx; sy += yy; n++; }
    }
  }
  if (n < 3) return null;   // precisa de um aglomerado (bolinha), não um pixel solto
  return [sx / n, sy / n];
}
function temVermelhoEm(img, x, y, raio) {
  var r = raio || 4;
  for (var dx = -r; dx <= r; dx += 2) {
    for (var dy = -r; dy <= r; dy += 2) {
      var xx = Math.max(0, Math.min(1439, Math.round(x + dx)));
      var yy = Math.max(0, Math.min(899, Math.round(y + dy)));
      var c = px(img, xx, yy);
      if (colors.red(c) > 175 && colors.green(c) < 85 && colors.blue(c) < 85) {
        return true;
      }
    }
  }
  return false;
}

var PAT_POS = { aba: [1169, 110], ir: [900, 395], explorar: [990, 300], patrulhar: [1261, 764] };
// Cor do marcador roxo (compasso da missão de patrulha) e cor da setinha/linha verde da rota.
function roxoMarca(c) { var r = colors.red(c), g = colors.green(c), b = colors.blue(c); return r > 120 && b > 150 && r > g + 25 && b > g + 40; }
function verdeRota(c) { var r = colors.red(c), g = colors.green(c), b = colors.blue(c); return g > 160 && b > 108 && g > b + 22 && g > r + 28; }  // verde MENTA da patrulha (azul alto); exclui o peão/torre verde da vila (azul baixo)
// Estado do roxinho pelo verde:
//  - "concluida": ✓ verde DENTRO do marcador (patrulha terminou -> coletar)
//  - "andando":  setinha verde no PÉ do postinho (patrulha a caminho -> esperar)
//  - "livre":    compasso puro, sem verde (-> mandar patrulha)
function estadoRoxinho(img, mx, my) {
  var dentro = 0;
  for (var y = my - 30; y < my + 30 && y < 895; y++) if (y >= 0) {
    for (var x = mx - 30; x < mx + 30; x++) if (x >= 0 && x < 1440 && verdeRota(px(img, x, y))) dentro++;
  }
  if (dentro > 25) return "concluida";
  var abaixo = 0;
  for (var y2 = my + 30; y2 < my + 150 && y2 < 895; y2++) {
    for (var x2 = mx - 35; x2 < mx + 35; x2++) if (x2 >= 0 && x2 < 1440 && verdeRota(px(img, x2, y2))) abaixo++;
  }
  if (abaixo > 15) return "andando";
  return "livre";
}
// Acha todos os roxinhos no mapa de exploração e classifica cada um (livre/andando/concluida).
function marcadoresRoxos(img) {
  var cell = 45, celulas = [];
  for (var cy = 150; cy < 700; cy += cell) {
    for (var cx = 400; cx < 1420; cx += cell) {
      var n = 0, sx = 0, sy = 0;
      for (var y = cy; y < cy + cell && y < 700; y += 3) for (var x = cx; x < cx + cell && x < 1420; x += 3) {
        if (roxoMarca(px(img, x, y))) { n++; sx += x; sy += y; }
      }
      if (n > 5) celulas.push({ n: n, x: sx / n, y: sy / n });
    }
  }
  // junta as células vizinhas no mesmo marcador (cada roxinho ocupa 2x2 células)
  var marc = [];
  for (var c = 0; c < celulas.length; c++) {
    var ce = celulas[c], m = null;
    for (var i = 0; i < marc.length; i++) if (Math.abs(ce.x - marc[i].x) < 60 && Math.abs(ce.y - marc[i].y) < 60) { m = marc[i]; break; }
    if (m) { m.sx += ce.x * ce.n; m.sy += ce.y * ce.n; m.n += ce.n; m.x = m.sx / m.n; m.y = m.sy / m.n; }
    else marc.push({ n: ce.n, sx: ce.x * ce.n, sy: ce.y * ce.n, x: ce.x, y: ce.y });
  }
  for (var k = 0; k < marc.length; k++) { marc[k].x = Math.round(marc[k].x); marc[k].y = Math.round(marc[k].y); marc[k].estado = estadoRoxinho(img, marc[k].x, marc[k].y); }
  return marc;
}
// Roxinho LIVRE mais "cheio" (compasso puro) para mandar patrulha.
function achaBolinhaRoxa(img, evitar) {
  function pertoDeAlgum(x, y) {
    if (!evitar) return false;
    for (var j = 0; j < evitar.length; j++) { var dx = x - evitar[j][0], dy = y - evitar[j][1]; if (dx * dx + dy * dy < 60 * 60) return true; }
    return false;
  }
  var ms = marcadoresRoxos(img), best = null, oc = 0;
  for (var i = 0; i < ms.length; i++) {
    if (ms[i].estado != "livre") { oc++; continue; }
    if (pertoDeAlgum(ms[i].x, ms[i].y)) continue;   // já patrulhei/tentei esse NESTA rodada
    if (!best || ms[i].n > best.n) best = ms[i];
  }
  achaBolinhaRoxa.ocupados = oc;
  return best ? [best.x, best.y] : null;
}
// Roxinho CONCLUÍDO (✓) para coletar a recompensa.
function achaRoxinhoConcluido(img) {
  var ms = marcadoresRoxos(img), best = null;
  for (var i = 0; i < ms.length; i++) if (ms[i].estado == "concluida" && (!best || ms[i].n > best.n)) best = ms[i];
  return best ? [best.x, best.y] : null;
}
// Alguma patrulha livre? (o card da livre fica dourado/selecionado)
function patrulhaLivre(img) {
  var cards = [[58, 338], [360, 641], [662, 943]], maxg = 0;
  for (var i = 0; i < cards.length; i++) {
    var n = 0;
    for (var y = 720; y < 887; y += 2) for (var x = cards[i][0]; x < cards[i][1]; x += 2) {
      var c = px(img, x, y);
      if (colors.red(c) > 150 && colors.green(c) > 110 && colors.green(c) < 200 && colors.blue(c) < 120 && colors.red(c) > colors.blue(c) + 50) n++;
    }
    if (n > maxg) maxg = n;
  }
  return maxg > 40;
}
// Espera um botão aparecer (por imagem) e devolve o centro dele. Sem coordenada fixa.
function esperarBotao(nome, reg, seg) {
  for (var i = 0; i < seg * 2; i++) {
    var im = tela(); var p = achaEmImg(im, nome, reg); im.recycle();
    if (p) return p;
    sleep(500);
  }
  return null;
}
// Envia patrulhas para as missões de exploração (bolinhas roxas): roxa -> IR -> EXPLORAR -> PATRULHAR, repetindo.
function explorarPatrulhas() {
  garantirMapa();
  var ePat = energia(true) * CFG.energiaMax;              // mandar patrulha (EXPLORAR) gasta 5 de energia
  var podeMandar = ePat >= (RESERVA_EXPL + 5);            // sem energia: só coleto as concluídas
  if (!abrirExploracao()) { sairDasTelas(); garantirMapa(); if (!abrirExploracao()) return "falhou: não abriu a Exploração"; }
  toca(real(PAT_POS.aba)); espera(1200, 1700);   // garante a aba EXPLORAÇÃO
  // 1) COLETA as patrulhas concluídas (✓ verde): clica no marcador e resgata igual às outras missões.
  //    É isso que libera as vagas de patrulha para mandar as novas.
  var coletadas = 0;
  for (var c = 0; c < 6 && rodando; c++) {
    var imc = tela(); var conc = achaRoxinhoConcluido(imc); imc.recycle();
    if (!conc) break;
    log("Patrulhas: patrulha concluída, coletando " + JSON.stringify(conc));
    toca(real(conc)); espera(1400, 2000);
    resgatarTudoSeAparecer();            // clica RESGATAR TUDO e/ou CONFIRMAR se aparecerem; senão resgata direto
    coletadas++;
    sairDasTelas(); garantirMapa();      // volta ao mapa de patrulhas para procurar a próxima concluída
    if (!abrirExploracao()) break;
    toca(real(PAT_POS.aba)); espera(1200, 1700);
  }
  // 2) MANDA patrulha nos compassos LIVRES
  var enviadas = 0, jaTentei = [];   // roxinhos já patrulhados/tentados NESTA rodada (zera a cada rodada)
  var voltarMapaPatrulha = function () { sairDasTelas(); garantirMapa(); if (!abrirExploracao()) return false; toca(real(PAT_POS.aba)); espera(1200, 1700); return true; };
  if (!podeMandar) log("Patrulhas: sem energia para mandar novas (tenho " + Math.round(ePat) + ", preciso de " + (RESERVA_EXPL + 5) + ") — fica para quando tiver energia");
  for (var i = 0; podeMandar && i < 8 && rodando; i++) {
    var im = tela(); var roxa = achaBolinhaRoxa(im, jaTentei); im.recycle();
    if (!roxa) {
      var oc = achaBolinhaRoxa.ocupados || 0;
      log(oc ? "Patrulhas: os roxinhos que sobraram já têm patrulha (a caminho ou concluída)" : (enviadas ? "Patrulhas: não há outro compasso livre" : "Patrulhas: não achei compasso livre"));
      break;
    }
    jaTentei.push(roxa);   // marca ANTES, para não re-selecionar esse mesmo nesta rodada (mesmo se falhar)
    log("Patrulhas: toco na bolinha roxa " + JSON.stringify(roxa));
    toca(real(roxa)); espera(900, 1300);
    var pIr = esperarBotao("pIr", [380, 150, 1060, 460], 5);
    if (!pIr) { log("Patrulhas: não apareceu o botão IR, tento o próximo"); if (!voltarMapaPatrulha()) break; continue; }
    log("Patrulhas: IR"); toca(real(pIr)); espera(2200, 3000);
    var pEx = esperarBotao("pExpl", [520, 120, 920, 520], 6);
    if (!pEx) { log("Patrulhas: não apareceu o botão EXPLORAR, tento o próximo"); if (!voltarMapaPatrulha()) break; continue; }
    log("Patrulhas: EXPLORAR"); toca(real(pEx)); espera(1600, 2300);
    var im2 = tela(); var livre = patrulhaLivre(im2); im2.recycle();
    if (!livre) { log("Patrulhas: nenhuma patrulha livre (todas ocupadas)"); sairDasTelas(); garantirMapa(); break; }
    var pPa = esperarBotao("pPatr", [950, 640, 490, 260], 4);
    if (!pPa) { log("Patrulhas: não apareceu o botão PATRULHAR, tento o próximo"); if (!voltarMapaPatrulha()) break; continue; }
    log("Patrulhas: PATRULHAR"); toca(real(pPa)); espera(2200, 3000);
    enviadas++;
    if (!voltarMapaPatrulha()) break;
  }
  garantirMapa();
  var partes = [];
  if (coletadas) partes.push("coletei " + coletadas + " concluída(s)");
  if (enviadas) partes.push("enviei " + enviadas + " patrulha(s)");
  return partes.length ? ("OK: " + partes.join(", ")) : "OK: nada a patrulhar agora";
}
// A bolinha de coletar recursos (canto inf direito) tem um anel DOURADO bem distinto.
// Procuro esse anel só na região do canto inferior direito (não nas bolinhas que aparecem no meio do mapa).
function achaBolinhaRecurso(img) {
  var n = 0;
  for (var y = 695; y < 795; y += 2) for (var x = 1250; x < 1350; x += 2) {
    var c = px(img, x, y);
    if (colors.red(c) > 190 && colors.green(c) > 160 && colors.blue(c) < 120 && colors.red(c) > colors.blue(c) + 80) n++;
  }
  if (n < 25) return null;              // anel incompleto = não tem bolinha
  return POS_RECURSOS.bolinha;          // sempre no mesmo lugar
}
// Coleta diária dos recursos da cidade (madeira, carne, pedra, ouro): toca na bolinha do canto inf direito
// até ela sumir. Sempre o MESMO botão (não toca nas bolinhas que aparecem em cima no mapa). 1x por dia.
function coletarRecursosDiario() {
  if (store.get(DIA_RECURSOS_KEY, "") === dataDeHoje()) return "";
  log("Recursos da cidade: coleta do dia");
  if (acha("lupa")) {                   // estou no mapa: entra na cidade pelo castelo (canto inf esquerdo)
    log("Recursos da cidade: indo para a cidade");
    toca(real(POS_RECURSOS.castelo));
    espera(2800, 3800);
  }
  var n = 0;
  for (var i = 0; i < 6 && rodando; i++) {
    var im = tela(), b = achaBolinhaRecurso(im); im.recycle();
    if (!b) break;
    log("Recursos da cidade: coletando (" + (n + 1) + ")");
    toca(real(b));
    n++;
    espera(2000, 2800);
  }
  garantirMapa();
  store.put(DIA_RECURSOS_KEY, dataDeHoje());
  return n ? ("OK: coletei " + n + " recurso(s)") : "OK: nada para coletar hoje";
}
function verificarEnergiaPerfilDiaria() {
  // Uma vez por dia: se hoje já foi verificado, não mexe mais até amanhã.
  if (store.get(DIA_ENERGIA_PERFIL_KEY, "") === diaJogo()) return "";

  garantirMapa();
  // Perfil: abre pelo avatar (coordenada fixa, tudo bem). O resto é achado pelo botão, não por coordenada.
  log("Energia do perfil: verificação do dia, abrindo o perfil");
  toca(real(ENERGIA_PERFIL_POS.avatar));
  espera(1500, 2200);

  // A bolinha vermelha do "+" só aparece quando há energia para coletar: procuro ela na faixa da direita (linha da Energia)
  var imgPerfil = tela();
  var ptVerm = acharVermelho(imgPerfil, [1300, 180, 140, 110]);
  imgPerfil.recycle();

  function voltarDoPerfil() {
    var b = esperaVoltar(2);
    if (b) toca(b); else toca(real(ENERGIA_PERFIL_POS.voltarPerfil));
    espera(1200, 1700);
    sairDasTelas();
  }

  if (!ptVerm) {
    log("Energia do perfil: '+' sem bolinha vermelha, nada para coletar hoje");
    voltarDoPerfil();
    store.put(DIA_ENERGIA_PERFIL_KEY, diaJogo());
    return "OK: nada para coletar hoje (vejo de novo amanhã)";
  }

  // Tem energia: toca no "+" (a bolinha fica no canto sup-dir do botão; o botão fica logo abaixo/à esquerda dela)
  log("Energia do perfil: '+' com bolinha vermelha, abrindo suprimentos");
  toca(real([ptVerm[0] - 23, ptVerm[1] + 17]));
  espera(1400, 2000);

  // Botão de resgate: EXATAMENTE "Resgatar e usar" (achado por imagem, rápido e sem OCR), nunca outro resgate
  var imgSup = tela();
  var btn = achaEmImg(imgSup, "resgusar", [900, 250, 540, 260]);
  imgSup.recycle();

  if (!btn) {
    // Não achei exatamente "Resgatar e usar": não resgato nada (pode ser outro item). Fecha e tenta de novo depois.
    log("Energia do perfil: não achei o botão 'Resgatar e usar' (não resgato outra coisa). Fechando.");
    var imx0 = tela(), xx0 = achaX(imx0); imx0.recycle();
    if (xx0) toca(real(xx0)); else toca(real(ENERGIA_PERFIL_POS.xSuprimentos));
    espera(1000, 1500);
    voltarDoPerfil();
    return "falhou: não achei o botão 'Resgatar e usar'";   // NÃO marca o dia: tenta de novo mais tarde
  }

  toca(real(btn));
  espera(1200, 1800);

  // Fecha SUPRIMENTOS DE ENERGIA no "X" (achado por template; coordenada só como último recurso)
  var imx = tela(), xx = achaX(imx); imx.recycle();
  if (xx) toca(real(xx)); else toca(real(ENERGIA_PERFIL_POS.xSuprimentos));
  espera(1100, 1600);

  voltarDoPerfil();
  store.put(DIA_ENERGIA_PERFIL_KEY, diaJogo());
  log("Energia do perfil: resgate do dia concluído; vejo de novo amanhã");
  return "OK: energia resgatada";
}
