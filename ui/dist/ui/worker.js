var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// ../../bulino/node_modules/clipper-lib/clipper.js
var require_clipper = __commonJS({
  "../../bulino/node_modules/clipper-lib/clipper.js"(exports, module) {
    (function() {
      "use strict";
      var ClipperLib3 = {};
      ClipperLib3.version = "6.4.2.2";
      ClipperLib3.use_lines = true;
      ClipperLib3.use_xyz = false;
      var isNode = false;
      if (typeof module !== "undefined" && module.exports) {
        module.exports = ClipperLib3;
        isNode = true;
      } else {
        if (typeof define === "function" && define.amd) {
          define(ClipperLib3);
        }
        if (typeof document !== "undefined") window.ClipperLib = ClipperLib3;
        else self["ClipperLib"] = ClipperLib3;
      }
      var navigator_appName;
      if (!isNode) {
        var nav = navigator.userAgent.toString().toLowerCase();
        navigator_appName = navigator.appName;
      } else {
        var nav = "chrome";
        navigator_appName = "Netscape";
      }
      var browser = {};
      if (nav.indexOf("chrome") != -1 && nav.indexOf("chromium") == -1) browser.chrome = 1;
      else browser.chrome = 0;
      if (nav.indexOf("chromium") != -1) browser.chromium = 1;
      else browser.chromium = 0;
      if (nav.indexOf("safari") != -1 && nav.indexOf("chrome") == -1 && nav.indexOf("chromium") == -1) browser.safari = 1;
      else browser.safari = 0;
      if (nav.indexOf("firefox") != -1) browser.firefox = 1;
      else browser.firefox = 0;
      if (nav.indexOf("firefox/17") != -1) browser.firefox17 = 1;
      else browser.firefox17 = 0;
      if (nav.indexOf("firefox/15") != -1) browser.firefox15 = 1;
      else browser.firefox15 = 0;
      if (nav.indexOf("firefox/3") != -1) browser.firefox3 = 1;
      else browser.firefox3 = 0;
      if (nav.indexOf("opera") != -1) browser.opera = 1;
      else browser.opera = 0;
      if (nav.indexOf("msie 10") != -1) browser.msie10 = 1;
      else browser.msie10 = 0;
      if (nav.indexOf("msie 9") != -1) browser.msie9 = 1;
      else browser.msie9 = 0;
      if (nav.indexOf("msie 8") != -1) browser.msie8 = 1;
      else browser.msie8 = 0;
      if (nav.indexOf("msie 7") != -1) browser.msie7 = 1;
      else browser.msie7 = 0;
      if (nav.indexOf("msie ") != -1) browser.msie = 1;
      else browser.msie = 0;
      ClipperLib3.biginteger_used = null;
      var dbits;
      var canary = 244837814094590;
      var j_lm = (canary & 16777215) == 15715070;
      function BigInteger(a, b, c) {
        ClipperLib3.biginteger_used = 1;
        if (a != null)
          if ("number" == typeof a && "undefined" == typeof b) this.fromInt(a);
          else if ("number" == typeof a) this.fromNumber(a, b, c);
          else if (b == null && "string" != typeof a) this.fromString(a, 256);
          else this.fromString(a, b);
      }
      function nbi() {
        return new BigInteger(null, void 0, void 0);
      }
      function am1(i, x, w, j, c, n) {
        while (--n >= 0) {
          var v = x * this[i++] + w[j] + c;
          c = Math.floor(v / 67108864);
          w[j++] = v & 67108863;
        }
        return c;
      }
      function am2(i, x, w, j, c, n) {
        var xl = x & 32767, xh = x >> 15;
        while (--n >= 0) {
          var l = this[i] & 32767;
          var h = this[i++] >> 15;
          var m = xh * l + h * xl;
          l = xl * l + ((m & 32767) << 15) + w[j] + (c & 1073741823);
          c = (l >>> 30) + (m >>> 15) + xh * h + (c >>> 30);
          w[j++] = l & 1073741823;
        }
        return c;
      }
      function am3(i, x, w, j, c, n) {
        var xl = x & 16383, xh = x >> 14;
        while (--n >= 0) {
          var l = this[i] & 16383;
          var h = this[i++] >> 14;
          var m = xh * l + h * xl;
          l = xl * l + ((m & 16383) << 14) + w[j] + c;
          c = (l >> 28) + (m >> 14) + xh * h;
          w[j++] = l & 268435455;
        }
        return c;
      }
      if (j_lm && navigator_appName == "Microsoft Internet Explorer") {
        BigInteger.prototype.am = am2;
        dbits = 30;
      } else if (j_lm && navigator_appName != "Netscape") {
        BigInteger.prototype.am = am1;
        dbits = 26;
      } else {
        BigInteger.prototype.am = am3;
        dbits = 28;
      }
      BigInteger.prototype.DB = dbits;
      BigInteger.prototype.DM = (1 << dbits) - 1;
      BigInteger.prototype.DV = 1 << dbits;
      var BI_FP = 52;
      BigInteger.prototype.FV = Math.pow(2, BI_FP);
      BigInteger.prototype.F1 = BI_FP - dbits;
      BigInteger.prototype.F2 = 2 * dbits - BI_FP;
      var BI_RM = "0123456789abcdefghijklmnopqrstuvwxyz";
      var BI_RC = new Array();
      var rr, vv;
      rr = "0".charCodeAt(0);
      for (vv = 0; vv <= 9; ++vv) BI_RC[rr++] = vv;
      rr = "a".charCodeAt(0);
      for (vv = 10; vv < 36; ++vv) BI_RC[rr++] = vv;
      rr = "A".charCodeAt(0);
      for (vv = 10; vv < 36; ++vv) BI_RC[rr++] = vv;
      function int2char(n) {
        return BI_RM.charAt(n);
      }
      function intAt(s, i) {
        var c = BI_RC[s.charCodeAt(i)];
        return c == null ? -1 : c;
      }
      function bnpCopyTo(r) {
        for (var i = this.t - 1; i >= 0; --i) r[i] = this[i];
        r.t = this.t;
        r.s = this.s;
      }
      function bnpFromInt(x) {
        this.t = 1;
        this.s = x < 0 ? -1 : 0;
        if (x > 0) this[0] = x;
        else if (x < -1) this[0] = x + this.DV;
        else this.t = 0;
      }
      function nbv(i) {
        var r = nbi();
        r.fromInt(i);
        return r;
      }
      function bnpFromString(s, b) {
        var k;
        if (b == 16) k = 4;
        else if (b == 8) k = 3;
        else if (b == 256) k = 8;
        else if (b == 2) k = 1;
        else if (b == 32) k = 5;
        else if (b == 4) k = 2;
        else {
          this.fromRadix(s, b);
          return;
        }
        this.t = 0;
        this.s = 0;
        var i = s.length, mi = false, sh = 0;
        while (--i >= 0) {
          var x = k == 8 ? s[i] & 255 : intAt(s, i);
          if (x < 0) {
            if (s.charAt(i) == "-") mi = true;
            continue;
          }
          mi = false;
          if (sh == 0)
            this[this.t++] = x;
          else if (sh + k > this.DB) {
            this[this.t - 1] |= (x & (1 << this.DB - sh) - 1) << sh;
            this[this.t++] = x >> this.DB - sh;
          } else
            this[this.t - 1] |= x << sh;
          sh += k;
          if (sh >= this.DB) sh -= this.DB;
        }
        if (k == 8 && (s[0] & 128) != 0) {
          this.s = -1;
          if (sh > 0) this[this.t - 1] |= (1 << this.DB - sh) - 1 << sh;
        }
        this.clamp();
        if (mi) BigInteger.ZERO.subTo(this, this);
      }
      function bnpClamp() {
        var c = this.s & this.DM;
        while (this.t > 0 && this[this.t - 1] == c) --this.t;
      }
      function bnToString(b) {
        if (this.s < 0) return "-" + this.negate().toString(b);
        var k;
        if (b == 16) k = 4;
        else if (b == 8) k = 3;
        else if (b == 2) k = 1;
        else if (b == 32) k = 5;
        else if (b == 4) k = 2;
        else return this.toRadix(b);
        var km = (1 << k) - 1, d, m = false, r = "", i = this.t;
        var p = this.DB - i * this.DB % k;
        if (i-- > 0) {
          if (p < this.DB && (d = this[i] >> p) > 0) {
            m = true;
            r = int2char(d);
          }
          while (i >= 0) {
            if (p < k) {
              d = (this[i] & (1 << p) - 1) << k - p;
              d |= this[--i] >> (p += this.DB - k);
            } else {
              d = this[i] >> (p -= k) & km;
              if (p <= 0) {
                p += this.DB;
                --i;
              }
            }
            if (d > 0) m = true;
            if (m) r += int2char(d);
          }
        }
        return m ? r : "0";
      }
      function bnNegate() {
        var r = nbi();
        BigInteger.ZERO.subTo(this, r);
        return r;
      }
      function bnAbs() {
        return this.s < 0 ? this.negate() : this;
      }
      function bnCompareTo(a) {
        var r = this.s - a.s;
        if (r != 0) return r;
        var i = this.t;
        r = i - a.t;
        if (r != 0) return this.s < 0 ? -r : r;
        while (--i >= 0)
          if ((r = this[i] - a[i]) != 0) return r;
        return 0;
      }
      function nbits(x) {
        var r = 1, t;
        if ((t = x >>> 16) != 0) {
          x = t;
          r += 16;
        }
        if ((t = x >> 8) != 0) {
          x = t;
          r += 8;
        }
        if ((t = x >> 4) != 0) {
          x = t;
          r += 4;
        }
        if ((t = x >> 2) != 0) {
          x = t;
          r += 2;
        }
        if ((t = x >> 1) != 0) {
          x = t;
          r += 1;
        }
        return r;
      }
      function bnBitLength() {
        if (this.t <= 0) return 0;
        return this.DB * (this.t - 1) + nbits(this[this.t - 1] ^ this.s & this.DM);
      }
      function bnpDLShiftTo(n, r) {
        var i;
        for (i = this.t - 1; i >= 0; --i) r[i + n] = this[i];
        for (i = n - 1; i >= 0; --i) r[i] = 0;
        r.t = this.t + n;
        r.s = this.s;
      }
      function bnpDRShiftTo(n, r) {
        for (var i = n; i < this.t; ++i) r[i - n] = this[i];
        r.t = Math.max(this.t - n, 0);
        r.s = this.s;
      }
      function bnpLShiftTo(n, r) {
        var bs = n % this.DB;
        var cbs = this.DB - bs;
        var bm = (1 << cbs) - 1;
        var ds = Math.floor(n / this.DB), c = this.s << bs & this.DM, i;
        for (i = this.t - 1; i >= 0; --i) {
          r[i + ds + 1] = this[i] >> cbs | c;
          c = (this[i] & bm) << bs;
        }
        for (i = ds - 1; i >= 0; --i) r[i] = 0;
        r[ds] = c;
        r.t = this.t + ds + 1;
        r.s = this.s;
        r.clamp();
      }
      function bnpRShiftTo(n, r) {
        r.s = this.s;
        var ds = Math.floor(n / this.DB);
        if (ds >= this.t) {
          r.t = 0;
          return;
        }
        var bs = n % this.DB;
        var cbs = this.DB - bs;
        var bm = (1 << bs) - 1;
        r[0] = this[ds] >> bs;
        for (var i = ds + 1; i < this.t; ++i) {
          r[i - ds - 1] |= (this[i] & bm) << cbs;
          r[i - ds] = this[i] >> bs;
        }
        if (bs > 0) r[this.t - ds - 1] |= (this.s & bm) << cbs;
        r.t = this.t - ds;
        r.clamp();
      }
      function bnpSubTo(a, r) {
        var i = 0, c = 0, m = Math.min(a.t, this.t);
        while (i < m) {
          c += this[i] - a[i];
          r[i++] = c & this.DM;
          c >>= this.DB;
        }
        if (a.t < this.t) {
          c -= a.s;
          while (i < this.t) {
            c += this[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          c += this.s;
        } else {
          c += this.s;
          while (i < a.t) {
            c -= a[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          c -= a.s;
        }
        r.s = c < 0 ? -1 : 0;
        if (c < -1) r[i++] = this.DV + c;
        else if (c > 0) r[i++] = c;
        r.t = i;
        r.clamp();
      }
      function bnpMultiplyTo(a, r) {
        var x = this.abs(), y = a.abs();
        var i = x.t;
        r.t = i + y.t;
        while (--i >= 0) r[i] = 0;
        for (i = 0; i < y.t; ++i) r[i + x.t] = x.am(0, y[i], r, i, 0, x.t);
        r.s = 0;
        r.clamp();
        if (this.s != a.s) BigInteger.ZERO.subTo(r, r);
      }
      function bnpSquareTo(r) {
        var x = this.abs();
        var i = r.t = 2 * x.t;
        while (--i >= 0) r[i] = 0;
        for (i = 0; i < x.t - 1; ++i) {
          var c = x.am(i, x[i], r, 2 * i, 0, 1);
          if ((r[i + x.t] += x.am(i + 1, 2 * x[i], r, 2 * i + 1, c, x.t - i - 1)) >= x.DV) {
            r[i + x.t] -= x.DV;
            r[i + x.t + 1] = 1;
          }
        }
        if (r.t > 0) r[r.t - 1] += x.am(i, x[i], r, 2 * i, 0, 1);
        r.s = 0;
        r.clamp();
      }
      function bnpDivRemTo(m, q, r) {
        var pm = m.abs();
        if (pm.t <= 0) return;
        var pt = this.abs();
        if (pt.t < pm.t) {
          if (q != null) q.fromInt(0);
          if (r != null) this.copyTo(r);
          return;
        }
        if (r == null) r = nbi();
        var y = nbi(), ts = this.s, ms = m.s;
        var nsh = this.DB - nbits(pm[pm.t - 1]);
        if (nsh > 0) {
          pm.lShiftTo(nsh, y);
          pt.lShiftTo(nsh, r);
        } else {
          pm.copyTo(y);
          pt.copyTo(r);
        }
        var ys = y.t;
        var y0 = y[ys - 1];
        if (y0 == 0) return;
        var yt = y0 * (1 << this.F1) + (ys > 1 ? y[ys - 2] >> this.F2 : 0);
        var d1 = this.FV / yt, d22 = (1 << this.F1) / yt, e = 1 << this.F2;
        var i = r.t, j = i - ys, t = q == null ? nbi() : q;
        y.dlShiftTo(j, t);
        if (r.compareTo(t) >= 0) {
          r[r.t++] = 1;
          r.subTo(t, r);
        }
        BigInteger.ONE.dlShiftTo(ys, t);
        t.subTo(y, y);
        while (y.t < ys) y[y.t++] = 0;
        while (--j >= 0) {
          var qd = r[--i] == y0 ? this.DM : Math.floor(r[i] * d1 + (r[i - 1] + e) * d22);
          if ((r[i] += y.am(0, qd, r, j, 0, ys)) < qd) {
            y.dlShiftTo(j, t);
            r.subTo(t, r);
            while (r[i] < --qd) r.subTo(t, r);
          }
        }
        if (q != null) {
          r.drShiftTo(ys, q);
          if (ts != ms) BigInteger.ZERO.subTo(q, q);
        }
        r.t = ys;
        r.clamp();
        if (nsh > 0) r.rShiftTo(nsh, r);
        if (ts < 0) BigInteger.ZERO.subTo(r, r);
      }
      function bnMod(a) {
        var r = nbi();
        this.abs().divRemTo(a, null, r);
        if (this.s < 0 && r.compareTo(BigInteger.ZERO) > 0) a.subTo(r, r);
        return r;
      }
      function Classic(m) {
        this.m = m;
      }
      function cConvert(x) {
        if (x.s < 0 || x.compareTo(this.m) >= 0) return x.mod(this.m);
        else return x;
      }
      function cRevert(x) {
        return x;
      }
      function cReduce(x) {
        x.divRemTo(this.m, null, x);
      }
      function cMulTo(x, y, r) {
        x.multiplyTo(y, r);
        this.reduce(r);
      }
      function cSqrTo(x, r) {
        x.squareTo(r);
        this.reduce(r);
      }
      Classic.prototype.convert = cConvert;
      Classic.prototype.revert = cRevert;
      Classic.prototype.reduce = cReduce;
      Classic.prototype.mulTo = cMulTo;
      Classic.prototype.sqrTo = cSqrTo;
      function bnpInvDigit() {
        if (this.t < 1) return 0;
        var x = this[0];
        if ((x & 1) == 0) return 0;
        var y = x & 3;
        y = y * (2 - (x & 15) * y) & 15;
        y = y * (2 - (x & 255) * y) & 255;
        y = y * (2 - ((x & 65535) * y & 65535)) & 65535;
        y = y * (2 - x * y % this.DV) % this.DV;
        return y > 0 ? this.DV - y : -y;
      }
      function Montgomery(m) {
        this.m = m;
        this.mp = m.invDigit();
        this.mpl = this.mp & 32767;
        this.mph = this.mp >> 15;
        this.um = (1 << m.DB - 15) - 1;
        this.mt2 = 2 * m.t;
      }
      function montConvert(x) {
        var r = nbi();
        x.abs().dlShiftTo(this.m.t, r);
        r.divRemTo(this.m, null, r);
        if (x.s < 0 && r.compareTo(BigInteger.ZERO) > 0) this.m.subTo(r, r);
        return r;
      }
      function montRevert(x) {
        var r = nbi();
        x.copyTo(r);
        this.reduce(r);
        return r;
      }
      function montReduce(x) {
        while (x.t <= this.mt2)
          x[x.t++] = 0;
        for (var i = 0; i < this.m.t; ++i) {
          var j = x[i] & 32767;
          var u0 = j * this.mpl + ((j * this.mph + (x[i] >> 15) * this.mpl & this.um) << 15) & x.DM;
          j = i + this.m.t;
          x[j] += this.m.am(0, u0, x, i, 0, this.m.t);
          while (x[j] >= x.DV) {
            x[j] -= x.DV;
            x[++j]++;
          }
        }
        x.clamp();
        x.drShiftTo(this.m.t, x);
        if (x.compareTo(this.m) >= 0) x.subTo(this.m, x);
      }
      function montSqrTo(x, r) {
        x.squareTo(r);
        this.reduce(r);
      }
      function montMulTo(x, y, r) {
        x.multiplyTo(y, r);
        this.reduce(r);
      }
      Montgomery.prototype.convert = montConvert;
      Montgomery.prototype.revert = montRevert;
      Montgomery.prototype.reduce = montReduce;
      Montgomery.prototype.mulTo = montMulTo;
      Montgomery.prototype.sqrTo = montSqrTo;
      function bnpIsEven() {
        return (this.t > 0 ? this[0] & 1 : this.s) == 0;
      }
      function bnpExp(e, z) {
        if (e > 4294967295 || e < 1) return BigInteger.ONE;
        var r = nbi(), r2 = nbi(), g = z.convert(this), i = nbits(e) - 1;
        g.copyTo(r);
        while (--i >= 0) {
          z.sqrTo(r, r2);
          if ((e & 1 << i) > 0) z.mulTo(r2, g, r);
          else {
            var t = r;
            r = r2;
            r2 = t;
          }
        }
        return z.revert(r);
      }
      function bnModPowInt(e, m) {
        var z;
        if (e < 256 || m.isEven()) z = new Classic(m);
        else z = new Montgomery(m);
        return this.exp(e, z);
      }
      BigInteger.prototype.copyTo = bnpCopyTo;
      BigInteger.prototype.fromInt = bnpFromInt;
      BigInteger.prototype.fromString = bnpFromString;
      BigInteger.prototype.clamp = bnpClamp;
      BigInteger.prototype.dlShiftTo = bnpDLShiftTo;
      BigInteger.prototype.drShiftTo = bnpDRShiftTo;
      BigInteger.prototype.lShiftTo = bnpLShiftTo;
      BigInteger.prototype.rShiftTo = bnpRShiftTo;
      BigInteger.prototype.subTo = bnpSubTo;
      BigInteger.prototype.multiplyTo = bnpMultiplyTo;
      BigInteger.prototype.squareTo = bnpSquareTo;
      BigInteger.prototype.divRemTo = bnpDivRemTo;
      BigInteger.prototype.invDigit = bnpInvDigit;
      BigInteger.prototype.isEven = bnpIsEven;
      BigInteger.prototype.exp = bnpExp;
      BigInteger.prototype.toString = bnToString;
      BigInteger.prototype.negate = bnNegate;
      BigInteger.prototype.abs = bnAbs;
      BigInteger.prototype.compareTo = bnCompareTo;
      BigInteger.prototype.bitLength = bnBitLength;
      BigInteger.prototype.mod = bnMod;
      BigInteger.prototype.modPowInt = bnModPowInt;
      BigInteger.ZERO = nbv(0);
      BigInteger.ONE = nbv(1);
      function bnClone() {
        var r = nbi();
        this.copyTo(r);
        return r;
      }
      function bnIntValue() {
        if (this.s < 0) {
          if (this.t == 1) return this[0] - this.DV;
          else if (this.t == 0) return -1;
        } else if (this.t == 1) return this[0];
        else if (this.t == 0) return 0;
        return (this[1] & (1 << 32 - this.DB) - 1) << this.DB | this[0];
      }
      function bnByteValue() {
        return this.t == 0 ? this.s : this[0] << 24 >> 24;
      }
      function bnShortValue() {
        return this.t == 0 ? this.s : this[0] << 16 >> 16;
      }
      function bnpChunkSize(r) {
        return Math.floor(Math.LN2 * this.DB / Math.log(r));
      }
      function bnSigNum() {
        if (this.s < 0) return -1;
        else if (this.t <= 0 || this.t == 1 && this[0] <= 0) return 0;
        else return 1;
      }
      function bnpToRadix(b) {
        if (b == null) b = 10;
        if (this.signum() == 0 || b < 2 || b > 36) return "0";
        var cs = this.chunkSize(b);
        var a = Math.pow(b, cs);
        var d = nbv(a), y = nbi(), z = nbi(), r = "";
        this.divRemTo(d, y, z);
        while (y.signum() > 0) {
          r = (a + z.intValue()).toString(b).substr(1) + r;
          y.divRemTo(d, y, z);
        }
        return z.intValue().toString(b) + r;
      }
      function bnpFromRadix(s, b) {
        this.fromInt(0);
        if (b == null) b = 10;
        var cs = this.chunkSize(b);
        var d = Math.pow(b, cs), mi = false, j = 0, w = 0;
        for (var i = 0; i < s.length; ++i) {
          var x = intAt(s, i);
          if (x < 0) {
            if (s.charAt(i) == "-" && this.signum() == 0) mi = true;
            continue;
          }
          w = b * w + x;
          if (++j >= cs) {
            this.dMultiply(d);
            this.dAddOffset(w, 0);
            j = 0;
            w = 0;
          }
        }
        if (j > 0) {
          this.dMultiply(Math.pow(b, j));
          this.dAddOffset(w, 0);
        }
        if (mi) BigInteger.ZERO.subTo(this, this);
      }
      function bnpFromNumber(a, b, c) {
        if ("number" == typeof b) {
          if (a < 2) this.fromInt(1);
          else {
            this.fromNumber(a, c);
            if (!this.testBit(a - 1))
              this.bitwiseTo(BigInteger.ONE.shiftLeft(a - 1), op_or, this);
            if (this.isEven()) this.dAddOffset(1, 0);
            while (!this.isProbablePrime(b)) {
              this.dAddOffset(2, 0);
              if (this.bitLength() > a) this.subTo(BigInteger.ONE.shiftLeft(a - 1), this);
            }
          }
        } else {
          var x = new Array(), t = a & 7;
          x.length = (a >> 3) + 1;
          b.nextBytes(x);
          if (t > 0) x[0] &= (1 << t) - 1;
          else x[0] = 0;
          this.fromString(x, 256);
        }
      }
      function bnToByteArray() {
        var i = this.t, r = new Array();
        r[0] = this.s;
        var p = this.DB - i * this.DB % 8, d, k = 0;
        if (i-- > 0) {
          if (p < this.DB && (d = this[i] >> p) != (this.s & this.DM) >> p)
            r[k++] = d | this.s << this.DB - p;
          while (i >= 0) {
            if (p < 8) {
              d = (this[i] & (1 << p) - 1) << 8 - p;
              d |= this[--i] >> (p += this.DB - 8);
            } else {
              d = this[i] >> (p -= 8) & 255;
              if (p <= 0) {
                p += this.DB;
                --i;
              }
            }
            if ((d & 128) != 0) d |= -256;
            if (k == 0 && (this.s & 128) != (d & 128)) ++k;
            if (k > 0 || d != this.s) r[k++] = d;
          }
        }
        return r;
      }
      function bnEquals(a) {
        return this.compareTo(a) == 0;
      }
      function bnMin(a) {
        return this.compareTo(a) < 0 ? this : a;
      }
      function bnMax(a) {
        return this.compareTo(a) > 0 ? this : a;
      }
      function bnpBitwiseTo(a, op, r) {
        var i, f, m = Math.min(a.t, this.t);
        for (i = 0; i < m; ++i) r[i] = op(this[i], a[i]);
        if (a.t < this.t) {
          f = a.s & this.DM;
          for (i = m; i < this.t; ++i) r[i] = op(this[i], f);
          r.t = this.t;
        } else {
          f = this.s & this.DM;
          for (i = m; i < a.t; ++i) r[i] = op(f, a[i]);
          r.t = a.t;
        }
        r.s = op(this.s, a.s);
        r.clamp();
      }
      function op_and(x, y) {
        return x & y;
      }
      function bnAnd(a) {
        var r = nbi();
        this.bitwiseTo(a, op_and, r);
        return r;
      }
      function op_or(x, y) {
        return x | y;
      }
      function bnOr(a) {
        var r = nbi();
        this.bitwiseTo(a, op_or, r);
        return r;
      }
      function op_xor(x, y) {
        return x ^ y;
      }
      function bnXor(a) {
        var r = nbi();
        this.bitwiseTo(a, op_xor, r);
        return r;
      }
      function op_andnot(x, y) {
        return x & ~y;
      }
      function bnAndNot(a) {
        var r = nbi();
        this.bitwiseTo(a, op_andnot, r);
        return r;
      }
      function bnNot() {
        var r = nbi();
        for (var i = 0; i < this.t; ++i) r[i] = this.DM & ~this[i];
        r.t = this.t;
        r.s = ~this.s;
        return r;
      }
      function bnShiftLeft(n) {
        var r = nbi();
        if (n < 0) this.rShiftTo(-n, r);
        else this.lShiftTo(n, r);
        return r;
      }
      function bnShiftRight(n) {
        var r = nbi();
        if (n < 0) this.lShiftTo(-n, r);
        else this.rShiftTo(n, r);
        return r;
      }
      function lbit(x) {
        if (x == 0) return -1;
        var r = 0;
        if ((x & 65535) == 0) {
          x >>= 16;
          r += 16;
        }
        if ((x & 255) == 0) {
          x >>= 8;
          r += 8;
        }
        if ((x & 15) == 0) {
          x >>= 4;
          r += 4;
        }
        if ((x & 3) == 0) {
          x >>= 2;
          r += 2;
        }
        if ((x & 1) == 0) ++r;
        return r;
      }
      function bnGetLowestSetBit() {
        for (var i = 0; i < this.t; ++i)
          if (this[i] != 0) return i * this.DB + lbit(this[i]);
        if (this.s < 0) return this.t * this.DB;
        return -1;
      }
      function cbit(x) {
        var r = 0;
        while (x != 0) {
          x &= x - 1;
          ++r;
        }
        return r;
      }
      function bnBitCount() {
        var r = 0, x = this.s & this.DM;
        for (var i = 0; i < this.t; ++i) r += cbit(this[i] ^ x);
        return r;
      }
      function bnTestBit(n) {
        var j = Math.floor(n / this.DB);
        if (j >= this.t) return this.s != 0;
        return (this[j] & 1 << n % this.DB) != 0;
      }
      function bnpChangeBit(n, op) {
        var r = BigInteger.ONE.shiftLeft(n);
        this.bitwiseTo(r, op, r);
        return r;
      }
      function bnSetBit(n) {
        return this.changeBit(n, op_or);
      }
      function bnClearBit(n) {
        return this.changeBit(n, op_andnot);
      }
      function bnFlipBit(n) {
        return this.changeBit(n, op_xor);
      }
      function bnpAddTo(a, r) {
        var i = 0, c = 0, m = Math.min(a.t, this.t);
        while (i < m) {
          c += this[i] + a[i];
          r[i++] = c & this.DM;
          c >>= this.DB;
        }
        if (a.t < this.t) {
          c += a.s;
          while (i < this.t) {
            c += this[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          c += this.s;
        } else {
          c += this.s;
          while (i < a.t) {
            c += a[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          c += a.s;
        }
        r.s = c < 0 ? -1 : 0;
        if (c > 0) r[i++] = c;
        else if (c < -1) r[i++] = this.DV + c;
        r.t = i;
        r.clamp();
      }
      function bnAdd(a) {
        var r = nbi();
        this.addTo(a, r);
        return r;
      }
      function bnSubtract(a) {
        var r = nbi();
        this.subTo(a, r);
        return r;
      }
      function bnMultiply(a) {
        var r = nbi();
        this.multiplyTo(a, r);
        return r;
      }
      function bnSquare() {
        var r = nbi();
        this.squareTo(r);
        return r;
      }
      function bnDivide(a) {
        var r = nbi();
        this.divRemTo(a, r, null);
        return r;
      }
      function bnRemainder(a) {
        var r = nbi();
        this.divRemTo(a, null, r);
        return r;
      }
      function bnDivideAndRemainder(a) {
        var q = nbi(), r = nbi();
        this.divRemTo(a, q, r);
        return new Array(q, r);
      }
      function bnpDMultiply(n) {
        this[this.t] = this.am(0, n - 1, this, 0, 0, this.t);
        ++this.t;
        this.clamp();
      }
      function bnpDAddOffset(n, w) {
        if (n == 0) return;
        while (this.t <= w) this[this.t++] = 0;
        this[w] += n;
        while (this[w] >= this.DV) {
          this[w] -= this.DV;
          if (++w >= this.t) this[this.t++] = 0;
          ++this[w];
        }
      }
      function NullExp() {
      }
      function nNop(x) {
        return x;
      }
      function nMulTo(x, y, r) {
        x.multiplyTo(y, r);
      }
      function nSqrTo(x, r) {
        x.squareTo(r);
      }
      NullExp.prototype.convert = nNop;
      NullExp.prototype.revert = nNop;
      NullExp.prototype.mulTo = nMulTo;
      NullExp.prototype.sqrTo = nSqrTo;
      function bnPow(e) {
        return this.exp(e, new NullExp());
      }
      function bnpMultiplyLowerTo(a, n, r) {
        var i = Math.min(this.t + a.t, n);
        r.s = 0;
        r.t = i;
        while (i > 0) r[--i] = 0;
        var j;
        for (j = r.t - this.t; i < j; ++i) r[i + this.t] = this.am(0, a[i], r, i, 0, this.t);
        for (j = Math.min(a.t, n); i < j; ++i) this.am(0, a[i], r, i, 0, n - i);
        r.clamp();
      }
      function bnpMultiplyUpperTo(a, n, r) {
        --n;
        var i = r.t = this.t + a.t - n;
        r.s = 0;
        while (--i >= 0) r[i] = 0;
        for (i = Math.max(n - this.t, 0); i < a.t; ++i)
          r[this.t + i - n] = this.am(n - i, a[i], r, 0, 0, this.t + i - n);
        r.clamp();
        r.drShiftTo(1, r);
      }
      function Barrett(m) {
        this.r2 = nbi();
        this.q3 = nbi();
        BigInteger.ONE.dlShiftTo(2 * m.t, this.r2);
        this.mu = this.r2.divide(m);
        this.m = m;
      }
      function barrettConvert(x) {
        if (x.s < 0 || x.t > 2 * this.m.t) return x.mod(this.m);
        else if (x.compareTo(this.m) < 0) return x;
        else {
          var r = nbi();
          x.copyTo(r);
          this.reduce(r);
          return r;
        }
      }
      function barrettRevert(x) {
        return x;
      }
      function barrettReduce(x) {
        x.drShiftTo(this.m.t - 1, this.r2);
        if (x.t > this.m.t + 1) {
          x.t = this.m.t + 1;
          x.clamp();
        }
        this.mu.multiplyUpperTo(this.r2, this.m.t + 1, this.q3);
        this.m.multiplyLowerTo(this.q3, this.m.t + 1, this.r2);
        while (x.compareTo(this.r2) < 0) x.dAddOffset(1, this.m.t + 1);
        x.subTo(this.r2, x);
        while (x.compareTo(this.m) >= 0) x.subTo(this.m, x);
      }
      function barrettSqrTo(x, r) {
        x.squareTo(r);
        this.reduce(r);
      }
      function barrettMulTo(x, y, r) {
        x.multiplyTo(y, r);
        this.reduce(r);
      }
      Barrett.prototype.convert = barrettConvert;
      Barrett.prototype.revert = barrettRevert;
      Barrett.prototype.reduce = barrettReduce;
      Barrett.prototype.mulTo = barrettMulTo;
      Barrett.prototype.sqrTo = barrettSqrTo;
      function bnModPow(e, m) {
        var i = e.bitLength(), k, r = nbv(1), z;
        if (i <= 0) return r;
        else if (i < 18) k = 1;
        else if (i < 48) k = 3;
        else if (i < 144) k = 4;
        else if (i < 768) k = 5;
        else k = 6;
        if (i < 8)
          z = new Classic(m);
        else if (m.isEven())
          z = new Barrett(m);
        else
          z = new Montgomery(m);
        var g = new Array(), n = 3, k1 = k - 1, km = (1 << k) - 1;
        g[1] = z.convert(this);
        if (k > 1) {
          var g2 = nbi();
          z.sqrTo(g[1], g2);
          while (n <= km) {
            g[n] = nbi();
            z.mulTo(g2, g[n - 2], g[n]);
            n += 2;
          }
        }
        var j = e.t - 1, w, is1 = true, r2 = nbi(), t;
        i = nbits(e[j]) - 1;
        while (j >= 0) {
          if (i >= k1) w = e[j] >> i - k1 & km;
          else {
            w = (e[j] & (1 << i + 1) - 1) << k1 - i;
            if (j > 0) w |= e[j - 1] >> this.DB + i - k1;
          }
          n = k;
          while ((w & 1) == 0) {
            w >>= 1;
            --n;
          }
          if ((i -= n) < 0) {
            i += this.DB;
            --j;
          }
          if (is1) {
            g[w].copyTo(r);
            is1 = false;
          } else {
            while (n > 1) {
              z.sqrTo(r, r2);
              z.sqrTo(r2, r);
              n -= 2;
            }
            if (n > 0) z.sqrTo(r, r2);
            else {
              t = r;
              r = r2;
              r2 = t;
            }
            z.mulTo(r2, g[w], r);
          }
          while (j >= 0 && (e[j] & 1 << i) == 0) {
            z.sqrTo(r, r2);
            t = r;
            r = r2;
            r2 = t;
            if (--i < 0) {
              i = this.DB - 1;
              --j;
            }
          }
        }
        return z.revert(r);
      }
      function bnGCD(a) {
        var x = this.s < 0 ? this.negate() : this.clone();
        var y = a.s < 0 ? a.negate() : a.clone();
        if (x.compareTo(y) < 0) {
          var t = x;
          x = y;
          y = t;
        }
        var i = x.getLowestSetBit(), g = y.getLowestSetBit();
        if (g < 0) return x;
        if (i < g) g = i;
        if (g > 0) {
          x.rShiftTo(g, x);
          y.rShiftTo(g, y);
        }
        while (x.signum() > 0) {
          if ((i = x.getLowestSetBit()) > 0) x.rShiftTo(i, x);
          if ((i = y.getLowestSetBit()) > 0) y.rShiftTo(i, y);
          if (x.compareTo(y) >= 0) {
            x.subTo(y, x);
            x.rShiftTo(1, x);
          } else {
            y.subTo(x, y);
            y.rShiftTo(1, y);
          }
        }
        if (g > 0) y.lShiftTo(g, y);
        return y;
      }
      function bnpModInt(n) {
        if (n <= 0) return 0;
        var d = this.DV % n, r = this.s < 0 ? n - 1 : 0;
        if (this.t > 0)
          if (d == 0) r = this[0] % n;
          else
            for (var i = this.t - 1; i >= 0; --i) r = (d * r + this[i]) % n;
        return r;
      }
      function bnModInverse(m) {
        var ac = m.isEven();
        if (this.isEven() && ac || m.signum() == 0) return BigInteger.ZERO;
        var u = m.clone(), v = this.clone();
        var a = nbv(1), b = nbv(0), c = nbv(0), d = nbv(1);
        while (u.signum() != 0) {
          while (u.isEven()) {
            u.rShiftTo(1, u);
            if (ac) {
              if (!a.isEven() || !b.isEven()) {
                a.addTo(this, a);
                b.subTo(m, b);
              }
              a.rShiftTo(1, a);
            } else if (!b.isEven()) b.subTo(m, b);
            b.rShiftTo(1, b);
          }
          while (v.isEven()) {
            v.rShiftTo(1, v);
            if (ac) {
              if (!c.isEven() || !d.isEven()) {
                c.addTo(this, c);
                d.subTo(m, d);
              }
              c.rShiftTo(1, c);
            } else if (!d.isEven()) d.subTo(m, d);
            d.rShiftTo(1, d);
          }
          if (u.compareTo(v) >= 0) {
            u.subTo(v, u);
            if (ac) a.subTo(c, a);
            b.subTo(d, b);
          } else {
            v.subTo(u, v);
            if (ac) c.subTo(a, c);
            d.subTo(b, d);
          }
        }
        if (v.compareTo(BigInteger.ONE) != 0) return BigInteger.ZERO;
        if (d.compareTo(m) >= 0) return d.subtract(m);
        if (d.signum() < 0) d.addTo(m, d);
        else return d;
        if (d.signum() < 0) return d.add(m);
        else return d;
      }
      var lowprimes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311, 313, 317, 331, 337, 347, 349, 353, 359, 367, 373, 379, 383, 389, 397, 401, 409, 419, 421, 431, 433, 439, 443, 449, 457, 461, 463, 467, 479, 487, 491, 499, 503, 509, 521, 523, 541, 547, 557, 563, 569, 571, 577, 587, 593, 599, 601, 607, 613, 617, 619, 631, 641, 643, 647, 653, 659, 661, 673, 677, 683, 691, 701, 709, 719, 727, 733, 739, 743, 751, 757, 761, 769, 773, 787, 797, 809, 811, 821, 823, 827, 829, 839, 853, 857, 859, 863, 877, 881, 883, 887, 907, 911, 919, 929, 937, 941, 947, 953, 967, 971, 977, 983, 991, 997];
      var lplim = (1 << 26) / lowprimes[lowprimes.length - 1];
      function bnIsProbablePrime(t) {
        var i, x = this.abs();
        if (x.t == 1 && x[0] <= lowprimes[lowprimes.length - 1]) {
          for (i = 0; i < lowprimes.length; ++i)
            if (x[0] == lowprimes[i]) return true;
          return false;
        }
        if (x.isEven()) return false;
        i = 1;
        while (i < lowprimes.length) {
          var m = lowprimes[i], j = i + 1;
          while (j < lowprimes.length && m < lplim) m *= lowprimes[j++];
          m = x.modInt(m);
          while (i < j)
            if (m % lowprimes[i++] == 0) return false;
        }
        return x.millerRabin(t);
      }
      function bnpMillerRabin(t) {
        var n1 = this.subtract(BigInteger.ONE);
        var k = n1.getLowestSetBit();
        if (k <= 0) return false;
        var r = n1.shiftRight(k);
        t = t + 1 >> 1;
        if (t > lowprimes.length) t = lowprimes.length;
        var a = nbi();
        for (var i = 0; i < t; ++i) {
          a.fromInt(lowprimes[Math.floor(Math.random() * lowprimes.length)]);
          var y = a.modPow(r, this);
          if (y.compareTo(BigInteger.ONE) != 0 && y.compareTo(n1) != 0) {
            var j = 1;
            while (j++ < k && y.compareTo(n1) != 0) {
              y = y.modPowInt(2, this);
              if (y.compareTo(BigInteger.ONE) == 0) return false;
            }
            if (y.compareTo(n1) != 0) return false;
          }
        }
        return true;
      }
      BigInteger.prototype.chunkSize = bnpChunkSize;
      BigInteger.prototype.toRadix = bnpToRadix;
      BigInteger.prototype.fromRadix = bnpFromRadix;
      BigInteger.prototype.fromNumber = bnpFromNumber;
      BigInteger.prototype.bitwiseTo = bnpBitwiseTo;
      BigInteger.prototype.changeBit = bnpChangeBit;
      BigInteger.prototype.addTo = bnpAddTo;
      BigInteger.prototype.dMultiply = bnpDMultiply;
      BigInteger.prototype.dAddOffset = bnpDAddOffset;
      BigInteger.prototype.multiplyLowerTo = bnpMultiplyLowerTo;
      BigInteger.prototype.multiplyUpperTo = bnpMultiplyUpperTo;
      BigInteger.prototype.modInt = bnpModInt;
      BigInteger.prototype.millerRabin = bnpMillerRabin;
      BigInteger.prototype.clone = bnClone;
      BigInteger.prototype.intValue = bnIntValue;
      BigInteger.prototype.byteValue = bnByteValue;
      BigInteger.prototype.shortValue = bnShortValue;
      BigInteger.prototype.signum = bnSigNum;
      BigInteger.prototype.toByteArray = bnToByteArray;
      BigInteger.prototype.equals = bnEquals;
      BigInteger.prototype.min = bnMin;
      BigInteger.prototype.max = bnMax;
      BigInteger.prototype.and = bnAnd;
      BigInteger.prototype.or = bnOr;
      BigInteger.prototype.xor = bnXor;
      BigInteger.prototype.andNot = bnAndNot;
      BigInteger.prototype.not = bnNot;
      BigInteger.prototype.shiftLeft = bnShiftLeft;
      BigInteger.prototype.shiftRight = bnShiftRight;
      BigInteger.prototype.getLowestSetBit = bnGetLowestSetBit;
      BigInteger.prototype.bitCount = bnBitCount;
      BigInteger.prototype.testBit = bnTestBit;
      BigInteger.prototype.setBit = bnSetBit;
      BigInteger.prototype.clearBit = bnClearBit;
      BigInteger.prototype.flipBit = bnFlipBit;
      BigInteger.prototype.add = bnAdd;
      BigInteger.prototype.subtract = bnSubtract;
      BigInteger.prototype.multiply = bnMultiply;
      BigInteger.prototype.divide = bnDivide;
      BigInteger.prototype.remainder = bnRemainder;
      BigInteger.prototype.divideAndRemainder = bnDivideAndRemainder;
      BigInteger.prototype.modPow = bnModPow;
      BigInteger.prototype.modInverse = bnModInverse;
      BigInteger.prototype.pow = bnPow;
      BigInteger.prototype.gcd = bnGCD;
      BigInteger.prototype.isProbablePrime = bnIsProbablePrime;
      BigInteger.prototype.square = bnSquare;
      var Int128 = BigInteger;
      Int128.prototype.IsNegative = function() {
        if (this.compareTo(Int128.ZERO) == -1) return true;
        else return false;
      };
      Int128.op_Equality = function(val1, val2) {
        if (val1.compareTo(val2) == 0) return true;
        else return false;
      };
      Int128.op_Inequality = function(val1, val2) {
        if (val1.compareTo(val2) != 0) return true;
        else return false;
      };
      Int128.op_GreaterThan = function(val1, val2) {
        if (val1.compareTo(val2) > 0) return true;
        else return false;
      };
      Int128.op_LessThan = function(val1, val2) {
        if (val1.compareTo(val2) < 0) return true;
        else return false;
      };
      Int128.op_Addition = function(lhs, rhs) {
        return new Int128(lhs, void 0, void 0).add(new Int128(rhs, void 0, void 0));
      };
      Int128.op_Subtraction = function(lhs, rhs) {
        return new Int128(lhs, void 0, void 0).subtract(new Int128(rhs, void 0, void 0));
      };
      Int128.Int128Mul = function(lhs, rhs) {
        return new Int128(lhs, void 0, void 0).multiply(new Int128(rhs, void 0, void 0));
      };
      Int128.op_Division = function(lhs, rhs) {
        return lhs.divide(rhs);
      };
      Int128.prototype.ToDouble = function() {
        return parseFloat(this.toString());
      };
      var Inherit = function(ce, ce2) {
        var p;
        if (typeof Object.getOwnPropertyNames === "undefined") {
          for (p in ce2.prototype)
            if (typeof ce.prototype[p] === "undefined" || ce.prototype[p] === Object.prototype[p]) ce.prototype[p] = ce2.prototype[p];
          for (p in ce2)
            if (typeof ce[p] === "undefined") ce[p] = ce2[p];
          ce.$baseCtor = ce2;
        } else {
          var props = Object.getOwnPropertyNames(ce2.prototype);
          for (var i = 0; i < props.length; i++)
            if (typeof Object.getOwnPropertyDescriptor(ce.prototype, props[i]) === "undefined") Object.defineProperty(ce.prototype, props[i], Object.getOwnPropertyDescriptor(ce2.prototype, props[i]));
          for (p in ce2)
            if (typeof ce[p] === "undefined") ce[p] = ce2[p];
          ce.$baseCtor = ce2;
        }
      };
      ClipperLib3.Path = function() {
        return [];
      };
      ClipperLib3.Path.prototype.push = Array.prototype.push;
      ClipperLib3.Paths = function() {
        return [];
      };
      ClipperLib3.Paths.prototype.push = Array.prototype.push;
      ClipperLib3.DoublePoint = function() {
        var a = arguments;
        this.X = 0;
        this.Y = 0;
        if (a.length === 1) {
          this.X = a[0].X;
          this.Y = a[0].Y;
        } else if (a.length === 2) {
          this.X = a[0];
          this.Y = a[1];
        }
      };
      ClipperLib3.DoublePoint0 = function() {
        this.X = 0;
        this.Y = 0;
      };
      ClipperLib3.DoublePoint0.prototype = ClipperLib3.DoublePoint.prototype;
      ClipperLib3.DoublePoint1 = function(dp) {
        this.X = dp.X;
        this.Y = dp.Y;
      };
      ClipperLib3.DoublePoint1.prototype = ClipperLib3.DoublePoint.prototype;
      ClipperLib3.DoublePoint2 = function(x, y) {
        this.X = x;
        this.Y = y;
      };
      ClipperLib3.DoublePoint2.prototype = ClipperLib3.DoublePoint.prototype;
      ClipperLib3.PolyNode = function() {
        this.m_Parent = null;
        this.m_polygon = new ClipperLib3.Path();
        this.m_Index = 0;
        this.m_jointype = 0;
        this.m_endtype = 0;
        this.m_Childs = [];
        this.IsOpen = false;
      };
      ClipperLib3.PolyNode.prototype.IsHoleNode = function() {
        var result = true;
        var node = this.m_Parent;
        while (node !== null) {
          result = !result;
          node = node.m_Parent;
        }
        return result;
      };
      ClipperLib3.PolyNode.prototype.ChildCount = function() {
        return this.m_Childs.length;
      };
      ClipperLib3.PolyNode.prototype.Contour = function() {
        return this.m_polygon;
      };
      ClipperLib3.PolyNode.prototype.AddChild = function(Child) {
        var cnt = this.m_Childs.length;
        this.m_Childs.push(Child);
        Child.m_Parent = this;
        Child.m_Index = cnt;
      };
      ClipperLib3.PolyNode.prototype.GetNext = function() {
        if (this.m_Childs.length > 0)
          return this.m_Childs[0];
        else
          return this.GetNextSiblingUp();
      };
      ClipperLib3.PolyNode.prototype.GetNextSiblingUp = function() {
        if (this.m_Parent === null)
          return null;
        else if (this.m_Index === this.m_Parent.m_Childs.length - 1)
          return this.m_Parent.GetNextSiblingUp();
        else
          return this.m_Parent.m_Childs[this.m_Index + 1];
      };
      ClipperLib3.PolyNode.prototype.Childs = function() {
        return this.m_Childs;
      };
      ClipperLib3.PolyNode.prototype.Parent = function() {
        return this.m_Parent;
      };
      ClipperLib3.PolyNode.prototype.IsHole = function() {
        return this.IsHoleNode();
      };
      ClipperLib3.PolyTree = function() {
        this.m_AllPolys = [];
        ClipperLib3.PolyNode.call(this);
      };
      ClipperLib3.PolyTree.prototype.Clear = function() {
        for (var i = 0, ilen = this.m_AllPolys.length; i < ilen; i++)
          this.m_AllPolys[i] = null;
        this.m_AllPolys.length = 0;
        this.m_Childs.length = 0;
      };
      ClipperLib3.PolyTree.prototype.GetFirst = function() {
        if (this.m_Childs.length > 0)
          return this.m_Childs[0];
        else
          return null;
      };
      ClipperLib3.PolyTree.prototype.Total = function() {
        var result = this.m_AllPolys.length;
        if (result > 0 && this.m_Childs[0] !== this.m_AllPolys[0]) result--;
        return result;
      };
      Inherit(ClipperLib3.PolyTree, ClipperLib3.PolyNode);
      ClipperLib3.Math_Abs_Int64 = ClipperLib3.Math_Abs_Int32 = ClipperLib3.Math_Abs_Double = function(a) {
        return Math.abs(a);
      };
      ClipperLib3.Math_Max_Int32_Int32 = function(a, b) {
        return Math.max(a, b);
      };
      if (browser.msie || browser.opera || browser.safari) ClipperLib3.Cast_Int32 = function(a) {
        return a | 0;
      };
      else ClipperLib3.Cast_Int32 = function(a) {
        return ~~a;
      };
      if (typeof Number.toInteger === "undefined")
        Number.toInteger = null;
      if (browser.chrome) ClipperLib3.Cast_Int64 = function(a) {
        if (a < -2147483648 || a > 2147483647)
          return a < 0 ? Math.ceil(a) : Math.floor(a);
        else return ~~a;
      };
      else if (browser.firefox && typeof Number.toInteger === "function") ClipperLib3.Cast_Int64 = function(a) {
        return Number.toInteger(a);
      };
      else if (browser.msie7 || browser.msie8) ClipperLib3.Cast_Int64 = function(a) {
        return parseInt(a, 10);
      };
      else if (browser.msie) ClipperLib3.Cast_Int64 = function(a) {
        if (a < -2147483648 || a > 2147483647)
          return a < 0 ? Math.ceil(a) : Math.floor(a);
        return a | 0;
      };
      else ClipperLib3.Cast_Int64 = function(a) {
        return a < 0 ? Math.ceil(a) : Math.floor(a);
      };
      ClipperLib3.Clear = function(a) {
        a.length = 0;
      };
      ClipperLib3.PI = 3.141592653589793;
      ClipperLib3.PI2 = 2 * 3.141592653589793;
      ClipperLib3.IntPoint = function() {
        var a = arguments, alen = a.length;
        this.X = 0;
        this.Y = 0;
        if (ClipperLib3.use_xyz) {
          this.Z = 0;
          if (alen === 3) {
            this.X = a[0];
            this.Y = a[1];
            this.Z = a[2];
          } else if (alen === 2) {
            this.X = a[0];
            this.Y = a[1];
            this.Z = 0;
          } else if (alen === 1) {
            if (a[0] instanceof ClipperLib3.DoublePoint) {
              var dp = a[0];
              this.X = ClipperLib3.Clipper.Round(dp.X);
              this.Y = ClipperLib3.Clipper.Round(dp.Y);
              this.Z = 0;
            } else {
              var pt = a[0];
              if (typeof pt.Z === "undefined") pt.Z = 0;
              this.X = pt.X;
              this.Y = pt.Y;
              this.Z = pt.Z;
            }
          } else {
            this.X = 0;
            this.Y = 0;
            this.Z = 0;
          }
        } else {
          if (alen === 2) {
            this.X = a[0];
            this.Y = a[1];
          } else if (alen === 1) {
            if (a[0] instanceof ClipperLib3.DoublePoint) {
              var dp = a[0];
              this.X = ClipperLib3.Clipper.Round(dp.X);
              this.Y = ClipperLib3.Clipper.Round(dp.Y);
            } else {
              var pt = a[0];
              this.X = pt.X;
              this.Y = pt.Y;
            }
          } else {
            this.X = 0;
            this.Y = 0;
          }
        }
      };
      ClipperLib3.IntPoint.op_Equality = function(a, b) {
        return a.X === b.X && a.Y === b.Y;
      };
      ClipperLib3.IntPoint.op_Inequality = function(a, b) {
        return a.X !== b.X || a.Y !== b.Y;
      };
      ClipperLib3.IntPoint0 = function() {
        this.X = 0;
        this.Y = 0;
        if (ClipperLib3.use_xyz)
          this.Z = 0;
      };
      ClipperLib3.IntPoint0.prototype = ClipperLib3.IntPoint.prototype;
      ClipperLib3.IntPoint1 = function(pt) {
        this.X = pt.X;
        this.Y = pt.Y;
        if (ClipperLib3.use_xyz) {
          if (typeof pt.Z === "undefined") this.Z = 0;
          else this.Z = pt.Z;
        }
      };
      ClipperLib3.IntPoint1.prototype = ClipperLib3.IntPoint.prototype;
      ClipperLib3.IntPoint1dp = function(dp) {
        this.X = ClipperLib3.Clipper.Round(dp.X);
        this.Y = ClipperLib3.Clipper.Round(dp.Y);
        if (ClipperLib3.use_xyz)
          this.Z = 0;
      };
      ClipperLib3.IntPoint1dp.prototype = ClipperLib3.IntPoint.prototype;
      ClipperLib3.IntPoint2 = function(x, y, z) {
        this.X = x;
        this.Y = y;
        if (ClipperLib3.use_xyz) {
          if (typeof z === "undefined") this.Z = 0;
          else this.Z = z;
        }
      };
      ClipperLib3.IntPoint2.prototype = ClipperLib3.IntPoint.prototype;
      ClipperLib3.IntRect = function() {
        var a = arguments, alen = a.length;
        if (alen === 4) {
          this.left = a[0];
          this.top = a[1];
          this.right = a[2];
          this.bottom = a[3];
        } else if (alen === 1) {
          var ir = a[0];
          this.left = ir.left;
          this.top = ir.top;
          this.right = ir.right;
          this.bottom = ir.bottom;
        } else {
          this.left = 0;
          this.top = 0;
          this.right = 0;
          this.bottom = 0;
        }
      };
      ClipperLib3.IntRect0 = function() {
        this.left = 0;
        this.top = 0;
        this.right = 0;
        this.bottom = 0;
      };
      ClipperLib3.IntRect0.prototype = ClipperLib3.IntRect.prototype;
      ClipperLib3.IntRect1 = function(ir) {
        this.left = ir.left;
        this.top = ir.top;
        this.right = ir.right;
        this.bottom = ir.bottom;
      };
      ClipperLib3.IntRect1.prototype = ClipperLib3.IntRect.prototype;
      ClipperLib3.IntRect4 = function(l, t, r, b) {
        this.left = l;
        this.top = t;
        this.right = r;
        this.bottom = b;
      };
      ClipperLib3.IntRect4.prototype = ClipperLib3.IntRect.prototype;
      ClipperLib3.ClipType = {
        ctIntersection: 0,
        ctUnion: 1,
        ctDifference: 2,
        ctXor: 3
      };
      ClipperLib3.PolyType = {
        ptSubject: 0,
        ptClip: 1
      };
      ClipperLib3.PolyFillType = {
        pftEvenOdd: 0,
        pftNonZero: 1,
        pftPositive: 2,
        pftNegative: 3
      };
      ClipperLib3.JoinType = {
        jtSquare: 0,
        jtRound: 1,
        jtMiter: 2
      };
      ClipperLib3.EndType = {
        etOpenSquare: 0,
        etOpenRound: 1,
        etOpenButt: 2,
        etClosedLine: 3,
        etClosedPolygon: 4
      };
      ClipperLib3.EdgeSide = {
        esLeft: 0,
        esRight: 1
      };
      ClipperLib3.Direction = {
        dRightToLeft: 0,
        dLeftToRight: 1
      };
      ClipperLib3.TEdge = function() {
        this.Bot = new ClipperLib3.IntPoint0();
        this.Curr = new ClipperLib3.IntPoint0();
        this.Top = new ClipperLib3.IntPoint0();
        this.Delta = new ClipperLib3.IntPoint0();
        this.Dx = 0;
        this.PolyTyp = ClipperLib3.PolyType.ptSubject;
        this.Side = ClipperLib3.EdgeSide.esLeft;
        this.WindDelta = 0;
        this.WindCnt = 0;
        this.WindCnt2 = 0;
        this.OutIdx = 0;
        this.Next = null;
        this.Prev = null;
        this.NextInLML = null;
        this.NextInAEL = null;
        this.PrevInAEL = null;
        this.NextInSEL = null;
        this.PrevInSEL = null;
      };
      ClipperLib3.IntersectNode = function() {
        this.Edge1 = null;
        this.Edge2 = null;
        this.Pt = new ClipperLib3.IntPoint0();
      };
      ClipperLib3.MyIntersectNodeSort = function() {
      };
      ClipperLib3.MyIntersectNodeSort.Compare = function(node1, node2) {
        var i = node2.Pt.Y - node1.Pt.Y;
        if (i > 0) return 1;
        else if (i < 0) return -1;
        else return 0;
      };
      ClipperLib3.LocalMinima = function() {
        this.Y = 0;
        this.LeftBound = null;
        this.RightBound = null;
        this.Next = null;
      };
      ClipperLib3.Scanbeam = function() {
        this.Y = 0;
        this.Next = null;
      };
      ClipperLib3.Maxima = function() {
        this.X = 0;
        this.Next = null;
        this.Prev = null;
      };
      ClipperLib3.OutRec = function() {
        this.Idx = 0;
        this.IsHole = false;
        this.IsOpen = false;
        this.FirstLeft = null;
        this.Pts = null;
        this.BottomPt = null;
        this.PolyNode = null;
      };
      ClipperLib3.OutPt = function() {
        this.Idx = 0;
        this.Pt = new ClipperLib3.IntPoint0();
        this.Next = null;
        this.Prev = null;
      };
      ClipperLib3.Join = function() {
        this.OutPt1 = null;
        this.OutPt2 = null;
        this.OffPt = new ClipperLib3.IntPoint0();
      };
      ClipperLib3.ClipperBase = function() {
        this.m_MinimaList = null;
        this.m_CurrentLM = null;
        this.m_edges = new Array();
        this.m_UseFullRange = false;
        this.m_HasOpenPaths = false;
        this.PreserveCollinear = false;
        this.m_Scanbeam = null;
        this.m_PolyOuts = null;
        this.m_ActiveEdges = null;
      };
      ClipperLib3.ClipperBase.horizontal = -9007199254740992;
      ClipperLib3.ClipperBase.Skip = -2;
      ClipperLib3.ClipperBase.Unassigned = -1;
      ClipperLib3.ClipperBase.tolerance = 1e-20;
      ClipperLib3.ClipperBase.loRange = 47453132;
      ClipperLib3.ClipperBase.hiRange = 4503599627370495;
      ClipperLib3.ClipperBase.near_zero = function(val) {
        return val > -ClipperLib3.ClipperBase.tolerance && val < ClipperLib3.ClipperBase.tolerance;
      };
      ClipperLib3.ClipperBase.IsHorizontal = function(e) {
        return e.Delta.Y === 0;
      };
      ClipperLib3.ClipperBase.prototype.PointIsVertex = function(pt, pp) {
        var pp2 = pp;
        do {
          if (ClipperLib3.IntPoint.op_Equality(pp2.Pt, pt))
            return true;
          pp2 = pp2.Next;
        } while (pp2 !== pp);
        return false;
      };
      ClipperLib3.ClipperBase.prototype.PointOnLineSegment = function(pt, linePt1, linePt2, UseFullRange) {
        if (UseFullRange)
          return pt.X === linePt1.X && pt.Y === linePt1.Y || pt.X === linePt2.X && pt.Y === linePt2.Y || pt.X > linePt1.X === pt.X < linePt2.X && pt.Y > linePt1.Y === pt.Y < linePt2.Y && Int128.op_Equality(
            Int128.Int128Mul(pt.X - linePt1.X, linePt2.Y - linePt1.Y),
            Int128.Int128Mul(linePt2.X - linePt1.X, pt.Y - linePt1.Y)
          );
        else
          return pt.X === linePt1.X && pt.Y === linePt1.Y || pt.X === linePt2.X && pt.Y === linePt2.Y || pt.X > linePt1.X === pt.X < linePt2.X && pt.Y > linePt1.Y === pt.Y < linePt2.Y && (pt.X - linePt1.X) * (linePt2.Y - linePt1.Y) === (linePt2.X - linePt1.X) * (pt.Y - linePt1.Y);
      };
      ClipperLib3.ClipperBase.prototype.PointOnPolygon = function(pt, pp, UseFullRange) {
        var pp2 = pp;
        while (true) {
          if (this.PointOnLineSegment(pt, pp2.Pt, pp2.Next.Pt, UseFullRange))
            return true;
          pp2 = pp2.Next;
          if (pp2 === pp)
            break;
        }
        return false;
      };
      ClipperLib3.ClipperBase.prototype.SlopesEqual = ClipperLib3.ClipperBase.SlopesEqual = function() {
        var a = arguments, alen = a.length;
        var e1, e2, pt1, pt2, pt3, pt4, UseFullRange;
        if (alen === 3) {
          e1 = a[0];
          e2 = a[1];
          UseFullRange = a[2];
          if (UseFullRange)
            return Int128.op_Equality(Int128.Int128Mul(e1.Delta.Y, e2.Delta.X), Int128.Int128Mul(e1.Delta.X, e2.Delta.Y));
          else
            return ClipperLib3.Cast_Int64(e1.Delta.Y * e2.Delta.X) === ClipperLib3.Cast_Int64(e1.Delta.X * e2.Delta.Y);
        } else if (alen === 4) {
          pt1 = a[0];
          pt2 = a[1];
          pt3 = a[2];
          UseFullRange = a[3];
          if (UseFullRange)
            return Int128.op_Equality(Int128.Int128Mul(pt1.Y - pt2.Y, pt2.X - pt3.X), Int128.Int128Mul(pt1.X - pt2.X, pt2.Y - pt3.Y));
          else
            return ClipperLib3.Cast_Int64((pt1.Y - pt2.Y) * (pt2.X - pt3.X)) - ClipperLib3.Cast_Int64((pt1.X - pt2.X) * (pt2.Y - pt3.Y)) === 0;
        } else {
          pt1 = a[0];
          pt2 = a[1];
          pt3 = a[2];
          pt4 = a[3];
          UseFullRange = a[4];
          if (UseFullRange)
            return Int128.op_Equality(Int128.Int128Mul(pt1.Y - pt2.Y, pt3.X - pt4.X), Int128.Int128Mul(pt1.X - pt2.X, pt3.Y - pt4.Y));
          else
            return ClipperLib3.Cast_Int64((pt1.Y - pt2.Y) * (pt3.X - pt4.X)) - ClipperLib3.Cast_Int64((pt1.X - pt2.X) * (pt3.Y - pt4.Y)) === 0;
        }
      };
      ClipperLib3.ClipperBase.SlopesEqual3 = function(e1, e2, UseFullRange) {
        if (UseFullRange)
          return Int128.op_Equality(Int128.Int128Mul(e1.Delta.Y, e2.Delta.X), Int128.Int128Mul(e1.Delta.X, e2.Delta.Y));
        else
          return ClipperLib3.Cast_Int64(e1.Delta.Y * e2.Delta.X) === ClipperLib3.Cast_Int64(e1.Delta.X * e2.Delta.Y);
      };
      ClipperLib3.ClipperBase.SlopesEqual4 = function(pt1, pt2, pt3, UseFullRange) {
        if (UseFullRange)
          return Int128.op_Equality(Int128.Int128Mul(pt1.Y - pt2.Y, pt2.X - pt3.X), Int128.Int128Mul(pt1.X - pt2.X, pt2.Y - pt3.Y));
        else
          return ClipperLib3.Cast_Int64((pt1.Y - pt2.Y) * (pt2.X - pt3.X)) - ClipperLib3.Cast_Int64((pt1.X - pt2.X) * (pt2.Y - pt3.Y)) === 0;
      };
      ClipperLib3.ClipperBase.SlopesEqual5 = function(pt1, pt2, pt3, pt4, UseFullRange) {
        if (UseFullRange)
          return Int128.op_Equality(Int128.Int128Mul(pt1.Y - pt2.Y, pt3.X - pt4.X), Int128.Int128Mul(pt1.X - pt2.X, pt3.Y - pt4.Y));
        else
          return ClipperLib3.Cast_Int64((pt1.Y - pt2.Y) * (pt3.X - pt4.X)) - ClipperLib3.Cast_Int64((pt1.X - pt2.X) * (pt3.Y - pt4.Y)) === 0;
      };
      ClipperLib3.ClipperBase.prototype.Clear = function() {
        this.DisposeLocalMinimaList();
        for (var i = 0, ilen = this.m_edges.length; i < ilen; ++i) {
          for (var j = 0, jlen = this.m_edges[i].length; j < jlen; ++j)
            this.m_edges[i][j] = null;
          ClipperLib3.Clear(this.m_edges[i]);
        }
        ClipperLib3.Clear(this.m_edges);
        this.m_UseFullRange = false;
        this.m_HasOpenPaths = false;
      };
      ClipperLib3.ClipperBase.prototype.DisposeLocalMinimaList = function() {
        while (this.m_MinimaList !== null) {
          var tmpLm = this.m_MinimaList.Next;
          this.m_MinimaList = null;
          this.m_MinimaList = tmpLm;
        }
        this.m_CurrentLM = null;
      };
      ClipperLib3.ClipperBase.prototype.RangeTest = function(Pt, useFullRange) {
        if (useFullRange.Value) {
          if (Pt.X > ClipperLib3.ClipperBase.hiRange || Pt.Y > ClipperLib3.ClipperBase.hiRange || -Pt.X > ClipperLib3.ClipperBase.hiRange || -Pt.Y > ClipperLib3.ClipperBase.hiRange)
            ClipperLib3.Error("Coordinate outside allowed range in RangeTest().");
        } else if (Pt.X > ClipperLib3.ClipperBase.loRange || Pt.Y > ClipperLib3.ClipperBase.loRange || -Pt.X > ClipperLib3.ClipperBase.loRange || -Pt.Y > ClipperLib3.ClipperBase.loRange) {
          useFullRange.Value = true;
          this.RangeTest(Pt, useFullRange);
        }
      };
      ClipperLib3.ClipperBase.prototype.InitEdge = function(e, eNext, ePrev, pt) {
        e.Next = eNext;
        e.Prev = ePrev;
        e.Curr.X = pt.X;
        e.Curr.Y = pt.Y;
        if (ClipperLib3.use_xyz) e.Curr.Z = pt.Z;
        e.OutIdx = -1;
      };
      ClipperLib3.ClipperBase.prototype.InitEdge2 = function(e, polyType) {
        if (e.Curr.Y >= e.Next.Curr.Y) {
          e.Bot.X = e.Curr.X;
          e.Bot.Y = e.Curr.Y;
          if (ClipperLib3.use_xyz) e.Bot.Z = e.Curr.Z;
          e.Top.X = e.Next.Curr.X;
          e.Top.Y = e.Next.Curr.Y;
          if (ClipperLib3.use_xyz) e.Top.Z = e.Next.Curr.Z;
        } else {
          e.Top.X = e.Curr.X;
          e.Top.Y = e.Curr.Y;
          if (ClipperLib3.use_xyz) e.Top.Z = e.Curr.Z;
          e.Bot.X = e.Next.Curr.X;
          e.Bot.Y = e.Next.Curr.Y;
          if (ClipperLib3.use_xyz) e.Bot.Z = e.Next.Curr.Z;
        }
        this.SetDx(e);
        e.PolyTyp = polyType;
      };
      ClipperLib3.ClipperBase.prototype.FindNextLocMin = function(E) {
        var E2;
        for (; ; ) {
          while (ClipperLib3.IntPoint.op_Inequality(E.Bot, E.Prev.Bot) || ClipperLib3.IntPoint.op_Equality(E.Curr, E.Top))
            E = E.Next;
          if (E.Dx !== ClipperLib3.ClipperBase.horizontal && E.Prev.Dx !== ClipperLib3.ClipperBase.horizontal)
            break;
          while (E.Prev.Dx === ClipperLib3.ClipperBase.horizontal)
            E = E.Prev;
          E2 = E;
          while (E.Dx === ClipperLib3.ClipperBase.horizontal)
            E = E.Next;
          if (E.Top.Y === E.Prev.Bot.Y)
            continue;
          if (E2.Prev.Bot.X < E.Bot.X)
            E = E2;
          break;
        }
        return E;
      };
      ClipperLib3.ClipperBase.prototype.ProcessBound = function(E, LeftBoundIsForward) {
        var EStart;
        var Result = E;
        var Horz;
        if (Result.OutIdx === ClipperLib3.ClipperBase.Skip) {
          E = Result;
          if (LeftBoundIsForward) {
            while (E.Top.Y === E.Next.Bot.Y) E = E.Next;
            while (E !== Result && E.Dx === ClipperLib3.ClipperBase.horizontal) E = E.Prev;
          } else {
            while (E.Top.Y === E.Prev.Bot.Y) E = E.Prev;
            while (E !== Result && E.Dx === ClipperLib3.ClipperBase.horizontal) E = E.Next;
          }
          if (E === Result) {
            if (LeftBoundIsForward) Result = E.Next;
            else Result = E.Prev;
          } else {
            if (LeftBoundIsForward)
              E = Result.Next;
            else
              E = Result.Prev;
            var locMin = new ClipperLib3.LocalMinima();
            locMin.Next = null;
            locMin.Y = E.Bot.Y;
            locMin.LeftBound = null;
            locMin.RightBound = E;
            E.WindDelta = 0;
            Result = this.ProcessBound(E, LeftBoundIsForward);
            this.InsertLocalMinima(locMin);
          }
          return Result;
        }
        if (E.Dx === ClipperLib3.ClipperBase.horizontal) {
          if (LeftBoundIsForward) EStart = E.Prev;
          else EStart = E.Next;
          if (EStart.Dx === ClipperLib3.ClipperBase.horizontal) {
            if (EStart.Bot.X !== E.Bot.X && EStart.Top.X !== E.Bot.X)
              this.ReverseHorizontal(E);
          } else if (EStart.Bot.X !== E.Bot.X)
            this.ReverseHorizontal(E);
        }
        EStart = E;
        if (LeftBoundIsForward) {
          while (Result.Top.Y === Result.Next.Bot.Y && Result.Next.OutIdx !== ClipperLib3.ClipperBase.Skip)
            Result = Result.Next;
          if (Result.Dx === ClipperLib3.ClipperBase.horizontal && Result.Next.OutIdx !== ClipperLib3.ClipperBase.Skip) {
            Horz = Result;
            while (Horz.Prev.Dx === ClipperLib3.ClipperBase.horizontal)
              Horz = Horz.Prev;
            if (Horz.Prev.Top.X > Result.Next.Top.X)
              Result = Horz.Prev;
          }
          while (E !== Result) {
            E.NextInLML = E.Next;
            if (E.Dx === ClipperLib3.ClipperBase.horizontal && E !== EStart && E.Bot.X !== E.Prev.Top.X)
              this.ReverseHorizontal(E);
            E = E.Next;
          }
          if (E.Dx === ClipperLib3.ClipperBase.horizontal && E !== EStart && E.Bot.X !== E.Prev.Top.X)
            this.ReverseHorizontal(E);
          Result = Result.Next;
        } else {
          while (Result.Top.Y === Result.Prev.Bot.Y && Result.Prev.OutIdx !== ClipperLib3.ClipperBase.Skip)
            Result = Result.Prev;
          if (Result.Dx === ClipperLib3.ClipperBase.horizontal && Result.Prev.OutIdx !== ClipperLib3.ClipperBase.Skip) {
            Horz = Result;
            while (Horz.Next.Dx === ClipperLib3.ClipperBase.horizontal)
              Horz = Horz.Next;
            if (Horz.Next.Top.X === Result.Prev.Top.X || Horz.Next.Top.X > Result.Prev.Top.X) {
              Result = Horz.Next;
            }
          }
          while (E !== Result) {
            E.NextInLML = E.Prev;
            if (E.Dx === ClipperLib3.ClipperBase.horizontal && E !== EStart && E.Bot.X !== E.Next.Top.X)
              this.ReverseHorizontal(E);
            E = E.Prev;
          }
          if (E.Dx === ClipperLib3.ClipperBase.horizontal && E !== EStart && E.Bot.X !== E.Next.Top.X)
            this.ReverseHorizontal(E);
          Result = Result.Prev;
        }
        return Result;
      };
      ClipperLib3.ClipperBase.prototype.AddPath = function(pg, polyType, Closed) {
        if (ClipperLib3.use_lines) {
          if (!Closed && polyType === ClipperLib3.PolyType.ptClip)
            ClipperLib3.Error("AddPath: Open paths must be subject.");
        } else {
          if (!Closed)
            ClipperLib3.Error("AddPath: Open paths have been disabled.");
        }
        var highI = pg.length - 1;
        if (Closed)
          while (highI > 0 && ClipperLib3.IntPoint.op_Equality(pg[highI], pg[0]))
            --highI;
        while (highI > 0 && ClipperLib3.IntPoint.op_Equality(pg[highI], pg[highI - 1]))
          --highI;
        if (Closed && highI < 2 || !Closed && highI < 1)
          return false;
        var edges = new Array();
        for (var i = 0; i <= highI; i++)
          edges.push(new ClipperLib3.TEdge());
        var IsFlat = true;
        edges[1].Curr.X = pg[1].X;
        edges[1].Curr.Y = pg[1].Y;
        if (ClipperLib3.use_xyz) edges[1].Curr.Z = pg[1].Z;
        var $1 = {
          Value: this.m_UseFullRange
        };
        this.RangeTest(pg[0], $1);
        this.m_UseFullRange = $1.Value;
        $1.Value = this.m_UseFullRange;
        this.RangeTest(pg[highI], $1);
        this.m_UseFullRange = $1.Value;
        this.InitEdge(edges[0], edges[1], edges[highI], pg[0]);
        this.InitEdge(edges[highI], edges[0], edges[highI - 1], pg[highI]);
        for (var i = highI - 1; i >= 1; --i) {
          $1.Value = this.m_UseFullRange;
          this.RangeTest(pg[i], $1);
          this.m_UseFullRange = $1.Value;
          this.InitEdge(edges[i], edges[i + 1], edges[i - 1], pg[i]);
        }
        var eStart = edges[0];
        var E = eStart, eLoopStop = eStart;
        for (; ; ) {
          if (E.Curr === E.Next.Curr && (Closed || E.Next !== eStart)) {
            if (E === E.Next)
              break;
            if (E === eStart)
              eStart = E.Next;
            E = this.RemoveEdge(E);
            eLoopStop = E;
            continue;
          }
          if (E.Prev === E.Next)
            break;
          else if (Closed && ClipperLib3.ClipperBase.SlopesEqual4(E.Prev.Curr, E.Curr, E.Next.Curr, this.m_UseFullRange) && (!this.PreserveCollinear || !this.Pt2IsBetweenPt1AndPt3(E.Prev.Curr, E.Curr, E.Next.Curr))) {
            if (E === eStart)
              eStart = E.Next;
            E = this.RemoveEdge(E);
            E = E.Prev;
            eLoopStop = E;
            continue;
          }
          E = E.Next;
          if (E === eLoopStop || !Closed && E.Next === eStart) break;
        }
        if (!Closed && E === E.Next || Closed && E.Prev === E.Next)
          return false;
        if (!Closed) {
          this.m_HasOpenPaths = true;
          eStart.Prev.OutIdx = ClipperLib3.ClipperBase.Skip;
        }
        E = eStart;
        do {
          this.InitEdge2(E, polyType);
          E = E.Next;
          if (IsFlat && E.Curr.Y !== eStart.Curr.Y)
            IsFlat = false;
        } while (E !== eStart);
        if (IsFlat) {
          if (Closed)
            return false;
          E.Prev.OutIdx = ClipperLib3.ClipperBase.Skip;
          var locMin = new ClipperLib3.LocalMinima();
          locMin.Next = null;
          locMin.Y = E.Bot.Y;
          locMin.LeftBound = null;
          locMin.RightBound = E;
          locMin.RightBound.Side = ClipperLib3.EdgeSide.esRight;
          locMin.RightBound.WindDelta = 0;
          for (; ; ) {
            if (E.Bot.X !== E.Prev.Top.X) this.ReverseHorizontal(E);
            if (E.Next.OutIdx === ClipperLib3.ClipperBase.Skip) break;
            E.NextInLML = E.Next;
            E = E.Next;
          }
          this.InsertLocalMinima(locMin);
          this.m_edges.push(edges);
          return true;
        }
        this.m_edges.push(edges);
        var leftBoundIsForward;
        var EMin = null;
        if (ClipperLib3.IntPoint.op_Equality(E.Prev.Bot, E.Prev.Top))
          E = E.Next;
        for (; ; ) {
          E = this.FindNextLocMin(E);
          if (E === EMin)
            break;
          else if (EMin === null)
            EMin = E;
          var locMin = new ClipperLib3.LocalMinima();
          locMin.Next = null;
          locMin.Y = E.Bot.Y;
          if (E.Dx < E.Prev.Dx) {
            locMin.LeftBound = E.Prev;
            locMin.RightBound = E;
            leftBoundIsForward = false;
          } else {
            locMin.LeftBound = E;
            locMin.RightBound = E.Prev;
            leftBoundIsForward = true;
          }
          locMin.LeftBound.Side = ClipperLib3.EdgeSide.esLeft;
          locMin.RightBound.Side = ClipperLib3.EdgeSide.esRight;
          if (!Closed)
            locMin.LeftBound.WindDelta = 0;
          else if (locMin.LeftBound.Next === locMin.RightBound)
            locMin.LeftBound.WindDelta = -1;
          else
            locMin.LeftBound.WindDelta = 1;
          locMin.RightBound.WindDelta = -locMin.LeftBound.WindDelta;
          E = this.ProcessBound(locMin.LeftBound, leftBoundIsForward);
          if (E.OutIdx === ClipperLib3.ClipperBase.Skip)
            E = this.ProcessBound(E, leftBoundIsForward);
          var E2 = this.ProcessBound(locMin.RightBound, !leftBoundIsForward);
          if (E2.OutIdx === ClipperLib3.ClipperBase.Skip) E2 = this.ProcessBound(E2, !leftBoundIsForward);
          if (locMin.LeftBound.OutIdx === ClipperLib3.ClipperBase.Skip)
            locMin.LeftBound = null;
          else if (locMin.RightBound.OutIdx === ClipperLib3.ClipperBase.Skip)
            locMin.RightBound = null;
          this.InsertLocalMinima(locMin);
          if (!leftBoundIsForward)
            E = E2;
        }
        return true;
      };
      ClipperLib3.ClipperBase.prototype.AddPaths = function(ppg, polyType, closed) {
        var result = false;
        for (var i = 0, ilen = ppg.length; i < ilen; ++i)
          if (this.AddPath(ppg[i], polyType, closed))
            result = true;
        return result;
      };
      ClipperLib3.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3 = function(pt1, pt2, pt3) {
        if (ClipperLib3.IntPoint.op_Equality(pt1, pt3) || ClipperLib3.IntPoint.op_Equality(pt1, pt2) || ClipperLib3.IntPoint.op_Equality(pt3, pt2))
          return false;
        else if (pt1.X !== pt3.X)
          return pt2.X > pt1.X === pt2.X < pt3.X;
        else
          return pt2.Y > pt1.Y === pt2.Y < pt3.Y;
      };
      ClipperLib3.ClipperBase.prototype.RemoveEdge = function(e) {
        e.Prev.Next = e.Next;
        e.Next.Prev = e.Prev;
        var result = e.Next;
        e.Prev = null;
        return result;
      };
      ClipperLib3.ClipperBase.prototype.SetDx = function(e) {
        e.Delta.X = e.Top.X - e.Bot.X;
        e.Delta.Y = e.Top.Y - e.Bot.Y;
        if (e.Delta.Y === 0) e.Dx = ClipperLib3.ClipperBase.horizontal;
        else e.Dx = e.Delta.X / e.Delta.Y;
      };
      ClipperLib3.ClipperBase.prototype.InsertLocalMinima = function(newLm) {
        if (this.m_MinimaList === null) {
          this.m_MinimaList = newLm;
        } else if (newLm.Y >= this.m_MinimaList.Y) {
          newLm.Next = this.m_MinimaList;
          this.m_MinimaList = newLm;
        } else {
          var tmpLm = this.m_MinimaList;
          while (tmpLm.Next !== null && newLm.Y < tmpLm.Next.Y)
            tmpLm = tmpLm.Next;
          newLm.Next = tmpLm.Next;
          tmpLm.Next = newLm;
        }
      };
      ClipperLib3.ClipperBase.prototype.PopLocalMinima = function(Y, current) {
        current.v = this.m_CurrentLM;
        if (this.m_CurrentLM !== null && this.m_CurrentLM.Y === Y) {
          this.m_CurrentLM = this.m_CurrentLM.Next;
          return true;
        }
        return false;
      };
      ClipperLib3.ClipperBase.prototype.ReverseHorizontal = function(e) {
        var tmp = e.Top.X;
        e.Top.X = e.Bot.X;
        e.Bot.X = tmp;
        if (ClipperLib3.use_xyz) {
          tmp = e.Top.Z;
          e.Top.Z = e.Bot.Z;
          e.Bot.Z = tmp;
        }
      };
      ClipperLib3.ClipperBase.prototype.Reset = function() {
        this.m_CurrentLM = this.m_MinimaList;
        if (this.m_CurrentLM === null)
          return;
        this.m_Scanbeam = null;
        var lm = this.m_MinimaList;
        while (lm !== null) {
          this.InsertScanbeam(lm.Y);
          var e = lm.LeftBound;
          if (e !== null) {
            e.Curr.X = e.Bot.X;
            e.Curr.Y = e.Bot.Y;
            if (ClipperLib3.use_xyz) e.Curr.Z = e.Bot.Z;
            e.OutIdx = ClipperLib3.ClipperBase.Unassigned;
          }
          e = lm.RightBound;
          if (e !== null) {
            e.Curr.X = e.Bot.X;
            e.Curr.Y = e.Bot.Y;
            if (ClipperLib3.use_xyz) e.Curr.Z = e.Bot.Z;
            e.OutIdx = ClipperLib3.ClipperBase.Unassigned;
          }
          lm = lm.Next;
        }
        this.m_ActiveEdges = null;
      };
      ClipperLib3.ClipperBase.prototype.InsertScanbeam = function(Y) {
        if (this.m_Scanbeam === null) {
          this.m_Scanbeam = new ClipperLib3.Scanbeam();
          this.m_Scanbeam.Next = null;
          this.m_Scanbeam.Y = Y;
        } else if (Y > this.m_Scanbeam.Y) {
          var newSb = new ClipperLib3.Scanbeam();
          newSb.Y = Y;
          newSb.Next = this.m_Scanbeam;
          this.m_Scanbeam = newSb;
        } else {
          var sb2 = this.m_Scanbeam;
          while (sb2.Next !== null && Y <= sb2.Next.Y) {
            sb2 = sb2.Next;
          }
          if (Y === sb2.Y) {
            return;
          }
          var newSb1 = new ClipperLib3.Scanbeam();
          newSb1.Y = Y;
          newSb1.Next = sb2.Next;
          sb2.Next = newSb1;
        }
      };
      ClipperLib3.ClipperBase.prototype.PopScanbeam = function(Y) {
        if (this.m_Scanbeam === null) {
          Y.v = 0;
          return false;
        }
        Y.v = this.m_Scanbeam.Y;
        this.m_Scanbeam = this.m_Scanbeam.Next;
        return true;
      };
      ClipperLib3.ClipperBase.prototype.LocalMinimaPending = function() {
        return this.m_CurrentLM !== null;
      };
      ClipperLib3.ClipperBase.prototype.CreateOutRec = function() {
        var result = new ClipperLib3.OutRec();
        result.Idx = ClipperLib3.ClipperBase.Unassigned;
        result.IsHole = false;
        result.IsOpen = false;
        result.FirstLeft = null;
        result.Pts = null;
        result.BottomPt = null;
        result.PolyNode = null;
        this.m_PolyOuts.push(result);
        result.Idx = this.m_PolyOuts.length - 1;
        return result;
      };
      ClipperLib3.ClipperBase.prototype.DisposeOutRec = function(index) {
        var outRec = this.m_PolyOuts[index];
        outRec.Pts = null;
        outRec = null;
        this.m_PolyOuts[index] = null;
      };
      ClipperLib3.ClipperBase.prototype.UpdateEdgeIntoAEL = function(e) {
        if (e.NextInLML === null) {
          ClipperLib3.Error("UpdateEdgeIntoAEL: invalid call");
        }
        var AelPrev = e.PrevInAEL;
        var AelNext = e.NextInAEL;
        e.NextInLML.OutIdx = e.OutIdx;
        if (AelPrev !== null) {
          AelPrev.NextInAEL = e.NextInLML;
        } else {
          this.m_ActiveEdges = e.NextInLML;
        }
        if (AelNext !== null) {
          AelNext.PrevInAEL = e.NextInLML;
        }
        e.NextInLML.Side = e.Side;
        e.NextInLML.WindDelta = e.WindDelta;
        e.NextInLML.WindCnt = e.WindCnt;
        e.NextInLML.WindCnt2 = e.WindCnt2;
        e = e.NextInLML;
        e.Curr.X = e.Bot.X;
        e.Curr.Y = e.Bot.Y;
        e.PrevInAEL = AelPrev;
        e.NextInAEL = AelNext;
        if (!ClipperLib3.ClipperBase.IsHorizontal(e)) {
          this.InsertScanbeam(e.Top.Y);
        }
        return e;
      };
      ClipperLib3.ClipperBase.prototype.SwapPositionsInAEL = function(edge1, edge2) {
        if (edge1.NextInAEL === edge1.PrevInAEL || edge2.NextInAEL === edge2.PrevInAEL) {
          return;
        }
        if (edge1.NextInAEL === edge2) {
          var next = edge2.NextInAEL;
          if (next !== null) {
            next.PrevInAEL = edge1;
          }
          var prev = edge1.PrevInAEL;
          if (prev !== null) {
            prev.NextInAEL = edge2;
          }
          edge2.PrevInAEL = prev;
          edge2.NextInAEL = edge1;
          edge1.PrevInAEL = edge2;
          edge1.NextInAEL = next;
        } else if (edge2.NextInAEL === edge1) {
          var next1 = edge1.NextInAEL;
          if (next1 !== null) {
            next1.PrevInAEL = edge2;
          }
          var prev1 = edge2.PrevInAEL;
          if (prev1 !== null) {
            prev1.NextInAEL = edge1;
          }
          edge1.PrevInAEL = prev1;
          edge1.NextInAEL = edge2;
          edge2.PrevInAEL = edge1;
          edge2.NextInAEL = next1;
        } else {
          var next2 = edge1.NextInAEL;
          var prev2 = edge1.PrevInAEL;
          edge1.NextInAEL = edge2.NextInAEL;
          if (edge1.NextInAEL !== null) {
            edge1.NextInAEL.PrevInAEL = edge1;
          }
          edge1.PrevInAEL = edge2.PrevInAEL;
          if (edge1.PrevInAEL !== null) {
            edge1.PrevInAEL.NextInAEL = edge1;
          }
          edge2.NextInAEL = next2;
          if (edge2.NextInAEL !== null) {
            edge2.NextInAEL.PrevInAEL = edge2;
          }
          edge2.PrevInAEL = prev2;
          if (edge2.PrevInAEL !== null) {
            edge2.PrevInAEL.NextInAEL = edge2;
          }
        }
        if (edge1.PrevInAEL === null) {
          this.m_ActiveEdges = edge1;
        } else {
          if (edge2.PrevInAEL === null) {
            this.m_ActiveEdges = edge2;
          }
        }
      };
      ClipperLib3.ClipperBase.prototype.DeleteFromAEL = function(e) {
        var AelPrev = e.PrevInAEL;
        var AelNext = e.NextInAEL;
        if (AelPrev === null && AelNext === null && e !== this.m_ActiveEdges) {
          return;
        }
        if (AelPrev !== null) {
          AelPrev.NextInAEL = AelNext;
        } else {
          this.m_ActiveEdges = AelNext;
        }
        if (AelNext !== null) {
          AelNext.PrevInAEL = AelPrev;
        }
        e.NextInAEL = null;
        e.PrevInAEL = null;
      };
      ClipperLib3.Clipper = function(InitOptions) {
        if (typeof InitOptions === "undefined") InitOptions = 0;
        this.m_PolyOuts = null;
        this.m_ClipType = ClipperLib3.ClipType.ctIntersection;
        this.m_Scanbeam = null;
        this.m_Maxima = null;
        this.m_ActiveEdges = null;
        this.m_SortedEdges = null;
        this.m_IntersectList = null;
        this.m_IntersectNodeComparer = null;
        this.m_ExecuteLocked = false;
        this.m_ClipFillType = ClipperLib3.PolyFillType.pftEvenOdd;
        this.m_SubjFillType = ClipperLib3.PolyFillType.pftEvenOdd;
        this.m_Joins = null;
        this.m_GhostJoins = null;
        this.m_UsingPolyTree = false;
        this.ReverseSolution = false;
        this.StrictlySimple = false;
        ClipperLib3.ClipperBase.call(this);
        this.m_Scanbeam = null;
        this.m_Maxima = null;
        this.m_ActiveEdges = null;
        this.m_SortedEdges = null;
        this.m_IntersectList = new Array();
        this.m_IntersectNodeComparer = ClipperLib3.MyIntersectNodeSort.Compare;
        this.m_ExecuteLocked = false;
        this.m_UsingPolyTree = false;
        this.m_PolyOuts = new Array();
        this.m_Joins = new Array();
        this.m_GhostJoins = new Array();
        this.ReverseSolution = (1 & InitOptions) !== 0;
        this.StrictlySimple = (2 & InitOptions) !== 0;
        this.PreserveCollinear = (4 & InitOptions) !== 0;
        if (ClipperLib3.use_xyz) {
          this.ZFillFunction = null;
        }
      };
      ClipperLib3.Clipper.ioReverseSolution = 1;
      ClipperLib3.Clipper.ioStrictlySimple = 2;
      ClipperLib3.Clipper.ioPreserveCollinear = 4;
      ClipperLib3.Clipper.prototype.Clear = function() {
        if (this.m_edges.length === 0)
          return;
        this.DisposeAllPolyPts();
        ClipperLib3.ClipperBase.prototype.Clear.call(this);
      };
      ClipperLib3.Clipper.prototype.InsertMaxima = function(X) {
        var newMax = new ClipperLib3.Maxima();
        newMax.X = X;
        if (this.m_Maxima === null) {
          this.m_Maxima = newMax;
          this.m_Maxima.Next = null;
          this.m_Maxima.Prev = null;
        } else if (X < this.m_Maxima.X) {
          newMax.Next = this.m_Maxima;
          newMax.Prev = null;
          this.m_Maxima = newMax;
        } else {
          var m = this.m_Maxima;
          while (m.Next !== null && X >= m.Next.X) {
            m = m.Next;
          }
          if (X === m.X) {
            return;
          }
          newMax.Next = m.Next;
          newMax.Prev = m;
          if (m.Next !== null) {
            m.Next.Prev = newMax;
          }
          m.Next = newMax;
        }
      };
      ClipperLib3.Clipper.prototype.Execute = function() {
        var a = arguments, alen = a.length, ispolytree = a[1] instanceof ClipperLib3.PolyTree;
        if (alen === 4 && !ispolytree) {
          var clipType = a[0], solution = a[1], subjFillType = a[2], clipFillType = a[3];
          if (this.m_ExecuteLocked)
            return false;
          if (this.m_HasOpenPaths)
            ClipperLib3.Error("Error: PolyTree struct is needed for open path clipping.");
          this.m_ExecuteLocked = true;
          ClipperLib3.Clear(solution);
          this.m_SubjFillType = subjFillType;
          this.m_ClipFillType = clipFillType;
          this.m_ClipType = clipType;
          this.m_UsingPolyTree = false;
          try {
            var succeeded = this.ExecuteInternal();
            if (succeeded) this.BuildResult(solution);
          } finally {
            this.DisposeAllPolyPts();
            this.m_ExecuteLocked = false;
          }
          return succeeded;
        } else if (alen === 4 && ispolytree) {
          var clipType = a[0], polytree = a[1], subjFillType = a[2], clipFillType = a[3];
          if (this.m_ExecuteLocked)
            return false;
          this.m_ExecuteLocked = true;
          this.m_SubjFillType = subjFillType;
          this.m_ClipFillType = clipFillType;
          this.m_ClipType = clipType;
          this.m_UsingPolyTree = true;
          try {
            var succeeded = this.ExecuteInternal();
            if (succeeded) this.BuildResult2(polytree);
          } finally {
            this.DisposeAllPolyPts();
            this.m_ExecuteLocked = false;
          }
          return succeeded;
        } else if (alen === 2 && !ispolytree) {
          var clipType = a[0], solution = a[1];
          return this.Execute(clipType, solution, ClipperLib3.PolyFillType.pftEvenOdd, ClipperLib3.PolyFillType.pftEvenOdd);
        } else if (alen === 2 && ispolytree) {
          var clipType = a[0], polytree = a[1];
          return this.Execute(clipType, polytree, ClipperLib3.PolyFillType.pftEvenOdd, ClipperLib3.PolyFillType.pftEvenOdd);
        }
      };
      ClipperLib3.Clipper.prototype.FixHoleLinkage = function(outRec) {
        if (outRec.FirstLeft === null || outRec.IsHole !== outRec.FirstLeft.IsHole && outRec.FirstLeft.Pts !== null)
          return;
        var orfl = outRec.FirstLeft;
        while (orfl !== null && (orfl.IsHole === outRec.IsHole || orfl.Pts === null))
          orfl = orfl.FirstLeft;
        outRec.FirstLeft = orfl;
      };
      ClipperLib3.Clipper.prototype.ExecuteInternal = function() {
        try {
          this.Reset();
          this.m_SortedEdges = null;
          this.m_Maxima = null;
          var botY = {}, topY = {};
          if (!this.PopScanbeam(botY)) {
            return false;
          }
          this.InsertLocalMinimaIntoAEL(botY.v);
          while (this.PopScanbeam(topY) || this.LocalMinimaPending()) {
            this.ProcessHorizontals();
            this.m_GhostJoins.length = 0;
            if (!this.ProcessIntersections(topY.v)) {
              return false;
            }
            this.ProcessEdgesAtTopOfScanbeam(topY.v);
            botY.v = topY.v;
            this.InsertLocalMinimaIntoAEL(botY.v);
          }
          var outRec, i, ilen;
          for (i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
            outRec = this.m_PolyOuts[i];
            if (outRec.Pts === null || outRec.IsOpen) continue;
            if ((outRec.IsHole ^ this.ReverseSolution) == this.Area$1(outRec) > 0)
              this.ReversePolyPtLinks(outRec.Pts);
          }
          this.JoinCommonEdges();
          for (i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
            outRec = this.m_PolyOuts[i];
            if (outRec.Pts === null)
              continue;
            else if (outRec.IsOpen)
              this.FixupOutPolyline(outRec);
            else
              this.FixupOutPolygon(outRec);
          }
          if (this.StrictlySimple) this.DoSimplePolygons();
          return true;
        } finally {
          this.m_Joins.length = 0;
          this.m_GhostJoins.length = 0;
        }
      };
      ClipperLib3.Clipper.prototype.DisposeAllPolyPts = function() {
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; ++i)
          this.DisposeOutRec(i);
        ClipperLib3.Clear(this.m_PolyOuts);
      };
      ClipperLib3.Clipper.prototype.AddJoin = function(Op1, Op2, OffPt) {
        var j = new ClipperLib3.Join();
        j.OutPt1 = Op1;
        j.OutPt2 = Op2;
        j.OffPt.X = OffPt.X;
        j.OffPt.Y = OffPt.Y;
        if (ClipperLib3.use_xyz) j.OffPt.Z = OffPt.Z;
        this.m_Joins.push(j);
      };
      ClipperLib3.Clipper.prototype.AddGhostJoin = function(Op, OffPt) {
        var j = new ClipperLib3.Join();
        j.OutPt1 = Op;
        j.OffPt.X = OffPt.X;
        j.OffPt.Y = OffPt.Y;
        if (ClipperLib3.use_xyz) j.OffPt.Z = OffPt.Z;
        this.m_GhostJoins.push(j);
      };
      ClipperLib3.Clipper.prototype.SetZ = function(pt, e1, e2) {
        if (this.ZFillFunction !== null) {
          if (pt.Z !== 0 || this.ZFillFunction === null) return;
          else if (ClipperLib3.IntPoint.op_Equality(pt, e1.Bot)) pt.Z = e1.Bot.Z;
          else if (ClipperLib3.IntPoint.op_Equality(pt, e1.Top)) pt.Z = e1.Top.Z;
          else if (ClipperLib3.IntPoint.op_Equality(pt, e2.Bot)) pt.Z = e2.Bot.Z;
          else if (ClipperLib3.IntPoint.op_Equality(pt, e2.Top)) pt.Z = e2.Top.Z;
          else this.ZFillFunction(e1.Bot, e1.Top, e2.Bot, e2.Top, pt);
        }
      };
      ClipperLib3.Clipper.prototype.InsertLocalMinimaIntoAEL = function(botY) {
        var lm = {};
        var lb;
        var rb;
        while (this.PopLocalMinima(botY, lm)) {
          lb = lm.v.LeftBound;
          rb = lm.v.RightBound;
          var Op1 = null;
          if (lb === null) {
            this.InsertEdgeIntoAEL(rb, null);
            this.SetWindingCount(rb);
            if (this.IsContributing(rb))
              Op1 = this.AddOutPt(rb, rb.Bot);
          } else if (rb === null) {
            this.InsertEdgeIntoAEL(lb, null);
            this.SetWindingCount(lb);
            if (this.IsContributing(lb))
              Op1 = this.AddOutPt(lb, lb.Bot);
            this.InsertScanbeam(lb.Top.Y);
          } else {
            this.InsertEdgeIntoAEL(lb, null);
            this.InsertEdgeIntoAEL(rb, lb);
            this.SetWindingCount(lb);
            rb.WindCnt = lb.WindCnt;
            rb.WindCnt2 = lb.WindCnt2;
            if (this.IsContributing(lb))
              Op1 = this.AddLocalMinPoly(lb, rb, lb.Bot);
            this.InsertScanbeam(lb.Top.Y);
          }
          if (rb !== null) {
            if (ClipperLib3.ClipperBase.IsHorizontal(rb)) {
              if (rb.NextInLML !== null) {
                this.InsertScanbeam(rb.NextInLML.Top.Y);
              }
              this.AddEdgeToSEL(rb);
            } else {
              this.InsertScanbeam(rb.Top.Y);
            }
          }
          if (lb === null || rb === null) continue;
          if (Op1 !== null && ClipperLib3.ClipperBase.IsHorizontal(rb) && this.m_GhostJoins.length > 0 && rb.WindDelta !== 0) {
            for (var i = 0, ilen = this.m_GhostJoins.length; i < ilen; i++) {
              var j = this.m_GhostJoins[i];
              if (this.HorzSegmentsOverlap(j.OutPt1.Pt.X, j.OffPt.X, rb.Bot.X, rb.Top.X))
                this.AddJoin(j.OutPt1, Op1, j.OffPt);
            }
          }
          if (lb.OutIdx >= 0 && lb.PrevInAEL !== null && lb.PrevInAEL.Curr.X === lb.Bot.X && lb.PrevInAEL.OutIdx >= 0 && ClipperLib3.ClipperBase.SlopesEqual5(lb.PrevInAEL.Curr, lb.PrevInAEL.Top, lb.Curr, lb.Top, this.m_UseFullRange) && lb.WindDelta !== 0 && lb.PrevInAEL.WindDelta !== 0) {
            var Op2 = this.AddOutPt(lb.PrevInAEL, lb.Bot);
            this.AddJoin(Op1, Op2, lb.Top);
          }
          if (lb.NextInAEL !== rb) {
            if (rb.OutIdx >= 0 && rb.PrevInAEL.OutIdx >= 0 && ClipperLib3.ClipperBase.SlopesEqual5(rb.PrevInAEL.Curr, rb.PrevInAEL.Top, rb.Curr, rb.Top, this.m_UseFullRange) && rb.WindDelta !== 0 && rb.PrevInAEL.WindDelta !== 0) {
              var Op2 = this.AddOutPt(rb.PrevInAEL, rb.Bot);
              this.AddJoin(Op1, Op2, rb.Top);
            }
            var e = lb.NextInAEL;
            if (e !== null)
              while (e !== rb) {
                this.IntersectEdges(rb, e, lb.Curr);
                e = e.NextInAEL;
              }
          }
        }
      };
      ClipperLib3.Clipper.prototype.InsertEdgeIntoAEL = function(edge, startEdge) {
        if (this.m_ActiveEdges === null) {
          edge.PrevInAEL = null;
          edge.NextInAEL = null;
          this.m_ActiveEdges = edge;
        } else if (startEdge === null && this.E2InsertsBeforeE1(this.m_ActiveEdges, edge)) {
          edge.PrevInAEL = null;
          edge.NextInAEL = this.m_ActiveEdges;
          this.m_ActiveEdges.PrevInAEL = edge;
          this.m_ActiveEdges = edge;
        } else {
          if (startEdge === null)
            startEdge = this.m_ActiveEdges;
          while (startEdge.NextInAEL !== null && !this.E2InsertsBeforeE1(startEdge.NextInAEL, edge))
            startEdge = startEdge.NextInAEL;
          edge.NextInAEL = startEdge.NextInAEL;
          if (startEdge.NextInAEL !== null)
            startEdge.NextInAEL.PrevInAEL = edge;
          edge.PrevInAEL = startEdge;
          startEdge.NextInAEL = edge;
        }
      };
      ClipperLib3.Clipper.prototype.E2InsertsBeforeE1 = function(e1, e2) {
        if (e2.Curr.X === e1.Curr.X) {
          if (e2.Top.Y > e1.Top.Y)
            return e2.Top.X < ClipperLib3.Clipper.TopX(e1, e2.Top.Y);
          else
            return e1.Top.X > ClipperLib3.Clipper.TopX(e2, e1.Top.Y);
        } else
          return e2.Curr.X < e1.Curr.X;
      };
      ClipperLib3.Clipper.prototype.IsEvenOddFillType = function(edge) {
        if (edge.PolyTyp === ClipperLib3.PolyType.ptSubject)
          return this.m_SubjFillType === ClipperLib3.PolyFillType.pftEvenOdd;
        else
          return this.m_ClipFillType === ClipperLib3.PolyFillType.pftEvenOdd;
      };
      ClipperLib3.Clipper.prototype.IsEvenOddAltFillType = function(edge) {
        if (edge.PolyTyp === ClipperLib3.PolyType.ptSubject)
          return this.m_ClipFillType === ClipperLib3.PolyFillType.pftEvenOdd;
        else
          return this.m_SubjFillType === ClipperLib3.PolyFillType.pftEvenOdd;
      };
      ClipperLib3.Clipper.prototype.IsContributing = function(edge) {
        var pft, pft2;
        if (edge.PolyTyp === ClipperLib3.PolyType.ptSubject) {
          pft = this.m_SubjFillType;
          pft2 = this.m_ClipFillType;
        } else {
          pft = this.m_ClipFillType;
          pft2 = this.m_SubjFillType;
        }
        switch (pft) {
          case ClipperLib3.PolyFillType.pftEvenOdd:
            if (edge.WindDelta === 0 && edge.WindCnt !== 1)
              return false;
            break;
          case ClipperLib3.PolyFillType.pftNonZero:
            if (Math.abs(edge.WindCnt) !== 1)
              return false;
            break;
          case ClipperLib3.PolyFillType.pftPositive:
            if (edge.WindCnt !== 1)
              return false;
            break;
          default:
            if (edge.WindCnt !== -1)
              return false;
            break;
        }
        switch (this.m_ClipType) {
          case ClipperLib3.ClipType.ctIntersection:
            switch (pft2) {
              case ClipperLib3.PolyFillType.pftEvenOdd:
              case ClipperLib3.PolyFillType.pftNonZero:
                return edge.WindCnt2 !== 0;
              case ClipperLib3.PolyFillType.pftPositive:
                return edge.WindCnt2 > 0;
              default:
                return edge.WindCnt2 < 0;
            }
          case ClipperLib3.ClipType.ctUnion:
            switch (pft2) {
              case ClipperLib3.PolyFillType.pftEvenOdd:
              case ClipperLib3.PolyFillType.pftNonZero:
                return edge.WindCnt2 === 0;
              case ClipperLib3.PolyFillType.pftPositive:
                return edge.WindCnt2 <= 0;
              default:
                return edge.WindCnt2 >= 0;
            }
          case ClipperLib3.ClipType.ctDifference:
            if (edge.PolyTyp === ClipperLib3.PolyType.ptSubject)
              switch (pft2) {
                case ClipperLib3.PolyFillType.pftEvenOdd:
                case ClipperLib3.PolyFillType.pftNonZero:
                  return edge.WindCnt2 === 0;
                case ClipperLib3.PolyFillType.pftPositive:
                  return edge.WindCnt2 <= 0;
                default:
                  return edge.WindCnt2 >= 0;
              }
            else
              switch (pft2) {
                case ClipperLib3.PolyFillType.pftEvenOdd:
                case ClipperLib3.PolyFillType.pftNonZero:
                  return edge.WindCnt2 !== 0;
                case ClipperLib3.PolyFillType.pftPositive:
                  return edge.WindCnt2 > 0;
                default:
                  return edge.WindCnt2 < 0;
              }
          case ClipperLib3.ClipType.ctXor:
            if (edge.WindDelta === 0)
              switch (pft2) {
                case ClipperLib3.PolyFillType.pftEvenOdd:
                case ClipperLib3.PolyFillType.pftNonZero:
                  return edge.WindCnt2 === 0;
                case ClipperLib3.PolyFillType.pftPositive:
                  return edge.WindCnt2 <= 0;
                default:
                  return edge.WindCnt2 >= 0;
              }
            else
              return true;
        }
        return true;
      };
      ClipperLib3.Clipper.prototype.SetWindingCount = function(edge) {
        var e = edge.PrevInAEL;
        while (e !== null && (e.PolyTyp !== edge.PolyTyp || e.WindDelta === 0))
          e = e.PrevInAEL;
        if (e === null) {
          var pft = edge.PolyTyp === ClipperLib3.PolyType.ptSubject ? this.m_SubjFillType : this.m_ClipFillType;
          if (edge.WindDelta === 0) {
            edge.WindCnt = pft === ClipperLib3.PolyFillType.pftNegative ? -1 : 1;
          } else {
            edge.WindCnt = edge.WindDelta;
          }
          edge.WindCnt2 = 0;
          e = this.m_ActiveEdges;
        } else if (edge.WindDelta === 0 && this.m_ClipType !== ClipperLib3.ClipType.ctUnion) {
          edge.WindCnt = 1;
          edge.WindCnt2 = e.WindCnt2;
          e = e.NextInAEL;
        } else if (this.IsEvenOddFillType(edge)) {
          if (edge.WindDelta === 0) {
            var Inside = true;
            var e2 = e.PrevInAEL;
            while (e2 !== null) {
              if (e2.PolyTyp === e.PolyTyp && e2.WindDelta !== 0)
                Inside = !Inside;
              e2 = e2.PrevInAEL;
            }
            edge.WindCnt = Inside ? 0 : 1;
          } else {
            edge.WindCnt = edge.WindDelta;
          }
          edge.WindCnt2 = e.WindCnt2;
          e = e.NextInAEL;
        } else {
          if (e.WindCnt * e.WindDelta < 0) {
            if (Math.abs(e.WindCnt) > 1) {
              if (e.WindDelta * edge.WindDelta < 0)
                edge.WindCnt = e.WindCnt;
              else
                edge.WindCnt = e.WindCnt + edge.WindDelta;
            } else
              edge.WindCnt = edge.WindDelta === 0 ? 1 : edge.WindDelta;
          } else {
            if (edge.WindDelta === 0)
              edge.WindCnt = e.WindCnt < 0 ? e.WindCnt - 1 : e.WindCnt + 1;
            else if (e.WindDelta * edge.WindDelta < 0)
              edge.WindCnt = e.WindCnt;
            else
              edge.WindCnt = e.WindCnt + edge.WindDelta;
          }
          edge.WindCnt2 = e.WindCnt2;
          e = e.NextInAEL;
        }
        if (this.IsEvenOddAltFillType(edge)) {
          while (e !== edge) {
            if (e.WindDelta !== 0)
              edge.WindCnt2 = edge.WindCnt2 === 0 ? 1 : 0;
            e = e.NextInAEL;
          }
        } else {
          while (e !== edge) {
            edge.WindCnt2 += e.WindDelta;
            e = e.NextInAEL;
          }
        }
      };
      ClipperLib3.Clipper.prototype.AddEdgeToSEL = function(edge) {
        if (this.m_SortedEdges === null) {
          this.m_SortedEdges = edge;
          edge.PrevInSEL = null;
          edge.NextInSEL = null;
        } else {
          edge.NextInSEL = this.m_SortedEdges;
          edge.PrevInSEL = null;
          this.m_SortedEdges.PrevInSEL = edge;
          this.m_SortedEdges = edge;
        }
      };
      ClipperLib3.Clipper.prototype.PopEdgeFromSEL = function(e) {
        e.v = this.m_SortedEdges;
        if (e.v === null) {
          return false;
        }
        var oldE = e.v;
        this.m_SortedEdges = e.v.NextInSEL;
        if (this.m_SortedEdges !== null) {
          this.m_SortedEdges.PrevInSEL = null;
        }
        oldE.NextInSEL = null;
        oldE.PrevInSEL = null;
        return true;
      };
      ClipperLib3.Clipper.prototype.CopyAELToSEL = function() {
        var e = this.m_ActiveEdges;
        this.m_SortedEdges = e;
        while (e !== null) {
          e.PrevInSEL = e.PrevInAEL;
          e.NextInSEL = e.NextInAEL;
          e = e.NextInAEL;
        }
      };
      ClipperLib3.Clipper.prototype.SwapPositionsInSEL = function(edge1, edge2) {
        if (edge1.NextInSEL === null && edge1.PrevInSEL === null)
          return;
        if (edge2.NextInSEL === null && edge2.PrevInSEL === null)
          return;
        if (edge1.NextInSEL === edge2) {
          var next = edge2.NextInSEL;
          if (next !== null)
            next.PrevInSEL = edge1;
          var prev = edge1.PrevInSEL;
          if (prev !== null)
            prev.NextInSEL = edge2;
          edge2.PrevInSEL = prev;
          edge2.NextInSEL = edge1;
          edge1.PrevInSEL = edge2;
          edge1.NextInSEL = next;
        } else if (edge2.NextInSEL === edge1) {
          var next = edge1.NextInSEL;
          if (next !== null)
            next.PrevInSEL = edge2;
          var prev = edge2.PrevInSEL;
          if (prev !== null)
            prev.NextInSEL = edge1;
          edge1.PrevInSEL = prev;
          edge1.NextInSEL = edge2;
          edge2.PrevInSEL = edge1;
          edge2.NextInSEL = next;
        } else {
          var next = edge1.NextInSEL;
          var prev = edge1.PrevInSEL;
          edge1.NextInSEL = edge2.NextInSEL;
          if (edge1.NextInSEL !== null)
            edge1.NextInSEL.PrevInSEL = edge1;
          edge1.PrevInSEL = edge2.PrevInSEL;
          if (edge1.PrevInSEL !== null)
            edge1.PrevInSEL.NextInSEL = edge1;
          edge2.NextInSEL = next;
          if (edge2.NextInSEL !== null)
            edge2.NextInSEL.PrevInSEL = edge2;
          edge2.PrevInSEL = prev;
          if (edge2.PrevInSEL !== null)
            edge2.PrevInSEL.NextInSEL = edge2;
        }
        if (edge1.PrevInSEL === null)
          this.m_SortedEdges = edge1;
        else if (edge2.PrevInSEL === null)
          this.m_SortedEdges = edge2;
      };
      ClipperLib3.Clipper.prototype.AddLocalMaxPoly = function(e1, e2, pt) {
        this.AddOutPt(e1, pt);
        if (e2.WindDelta === 0) this.AddOutPt(e2, pt);
        if (e1.OutIdx === e2.OutIdx) {
          e1.OutIdx = -1;
          e2.OutIdx = -1;
        } else if (e1.OutIdx < e2.OutIdx)
          this.AppendPolygon(e1, e2);
        else
          this.AppendPolygon(e2, e1);
      };
      ClipperLib3.Clipper.prototype.AddLocalMinPoly = function(e1, e2, pt) {
        var result;
        var e, prevE;
        if (ClipperLib3.ClipperBase.IsHorizontal(e2) || e1.Dx > e2.Dx) {
          result = this.AddOutPt(e1, pt);
          e2.OutIdx = e1.OutIdx;
          e1.Side = ClipperLib3.EdgeSide.esLeft;
          e2.Side = ClipperLib3.EdgeSide.esRight;
          e = e1;
          if (e.PrevInAEL === e2)
            prevE = e2.PrevInAEL;
          else
            prevE = e.PrevInAEL;
        } else {
          result = this.AddOutPt(e2, pt);
          e1.OutIdx = e2.OutIdx;
          e1.Side = ClipperLib3.EdgeSide.esRight;
          e2.Side = ClipperLib3.EdgeSide.esLeft;
          e = e2;
          if (e.PrevInAEL === e1)
            prevE = e1.PrevInAEL;
          else
            prevE = e.PrevInAEL;
        }
        if (prevE !== null && prevE.OutIdx >= 0 && prevE.Top.Y < pt.Y && e.Top.Y < pt.Y) {
          var xPrev = ClipperLib3.Clipper.TopX(prevE, pt.Y);
          var xE = ClipperLib3.Clipper.TopX(e, pt.Y);
          if (xPrev === xE && e.WindDelta !== 0 && prevE.WindDelta !== 0 && ClipperLib3.ClipperBase.SlopesEqual5(new ClipperLib3.IntPoint2(xPrev, pt.Y), prevE.Top, new ClipperLib3.IntPoint2(xE, pt.Y), e.Top, this.m_UseFullRange)) {
            var outPt = this.AddOutPt(prevE, pt);
            this.AddJoin(result, outPt, e.Top);
          }
        }
        return result;
      };
      ClipperLib3.Clipper.prototype.AddOutPt = function(e, pt) {
        if (e.OutIdx < 0) {
          var outRec = this.CreateOutRec();
          outRec.IsOpen = e.WindDelta === 0;
          var newOp = new ClipperLib3.OutPt();
          outRec.Pts = newOp;
          newOp.Idx = outRec.Idx;
          newOp.Pt.X = pt.X;
          newOp.Pt.Y = pt.Y;
          if (ClipperLib3.use_xyz) newOp.Pt.Z = pt.Z;
          newOp.Next = newOp;
          newOp.Prev = newOp;
          if (!outRec.IsOpen)
            this.SetHoleState(e, outRec);
          e.OutIdx = outRec.Idx;
          return newOp;
        } else {
          var outRec = this.m_PolyOuts[e.OutIdx];
          var op = outRec.Pts;
          var ToFront = e.Side === ClipperLib3.EdgeSide.esLeft;
          if (ToFront && ClipperLib3.IntPoint.op_Equality(pt, op.Pt))
            return op;
          else if (!ToFront && ClipperLib3.IntPoint.op_Equality(pt, op.Prev.Pt))
            return op.Prev;
          var newOp = new ClipperLib3.OutPt();
          newOp.Idx = outRec.Idx;
          newOp.Pt.X = pt.X;
          newOp.Pt.Y = pt.Y;
          if (ClipperLib3.use_xyz) newOp.Pt.Z = pt.Z;
          newOp.Next = op;
          newOp.Prev = op.Prev;
          newOp.Prev.Next = newOp;
          op.Prev = newOp;
          if (ToFront)
            outRec.Pts = newOp;
          return newOp;
        }
      };
      ClipperLib3.Clipper.prototype.GetLastOutPt = function(e) {
        var outRec = this.m_PolyOuts[e.OutIdx];
        if (e.Side === ClipperLib3.EdgeSide.esLeft) {
          return outRec.Pts;
        } else {
          return outRec.Pts.Prev;
        }
      };
      ClipperLib3.Clipper.prototype.SwapPoints = function(pt1, pt2) {
        var tmp = new ClipperLib3.IntPoint1(pt1.Value);
        pt1.Value.X = pt2.Value.X;
        pt1.Value.Y = pt2.Value.Y;
        if (ClipperLib3.use_xyz) pt1.Value.Z = pt2.Value.Z;
        pt2.Value.X = tmp.X;
        pt2.Value.Y = tmp.Y;
        if (ClipperLib3.use_xyz) pt2.Value.Z = tmp.Z;
      };
      ClipperLib3.Clipper.prototype.HorzSegmentsOverlap = function(seg1a, seg1b, seg2a, seg2b) {
        var tmp;
        if (seg1a > seg1b) {
          tmp = seg1a;
          seg1a = seg1b;
          seg1b = tmp;
        }
        if (seg2a > seg2b) {
          tmp = seg2a;
          seg2a = seg2b;
          seg2b = tmp;
        }
        return seg1a < seg2b && seg2a < seg1b;
      };
      ClipperLib3.Clipper.prototype.SetHoleState = function(e, outRec) {
        var e2 = e.PrevInAEL;
        var eTmp = null;
        while (e2 !== null) {
          if (e2.OutIdx >= 0 && e2.WindDelta !== 0) {
            if (eTmp === null)
              eTmp = e2;
            else if (eTmp.OutIdx === e2.OutIdx)
              eTmp = null;
          }
          e2 = e2.PrevInAEL;
        }
        if (eTmp === null) {
          outRec.FirstLeft = null;
          outRec.IsHole = false;
        } else {
          outRec.FirstLeft = this.m_PolyOuts[eTmp.OutIdx];
          outRec.IsHole = !outRec.FirstLeft.IsHole;
        }
      };
      ClipperLib3.Clipper.prototype.GetDx = function(pt1, pt2) {
        if (pt1.Y === pt2.Y)
          return ClipperLib3.ClipperBase.horizontal;
        else
          return (pt2.X - pt1.X) / (pt2.Y - pt1.Y);
      };
      ClipperLib3.Clipper.prototype.FirstIsBottomPt = function(btmPt1, btmPt2) {
        var p = btmPt1.Prev;
        while (ClipperLib3.IntPoint.op_Equality(p.Pt, btmPt1.Pt) && p !== btmPt1)
          p = p.Prev;
        var dx1p = Math.abs(this.GetDx(btmPt1.Pt, p.Pt));
        p = btmPt1.Next;
        while (ClipperLib3.IntPoint.op_Equality(p.Pt, btmPt1.Pt) && p !== btmPt1)
          p = p.Next;
        var dx1n = Math.abs(this.GetDx(btmPt1.Pt, p.Pt));
        p = btmPt2.Prev;
        while (ClipperLib3.IntPoint.op_Equality(p.Pt, btmPt2.Pt) && p !== btmPt2)
          p = p.Prev;
        var dx2p = Math.abs(this.GetDx(btmPt2.Pt, p.Pt));
        p = btmPt2.Next;
        while (ClipperLib3.IntPoint.op_Equality(p.Pt, btmPt2.Pt) && p !== btmPt2)
          p = p.Next;
        var dx2n = Math.abs(this.GetDx(btmPt2.Pt, p.Pt));
        if (Math.max(dx1p, dx1n) === Math.max(dx2p, dx2n) && Math.min(dx1p, dx1n) === Math.min(dx2p, dx2n)) {
          return this.Area(btmPt1) > 0;
        } else {
          return dx1p >= dx2p && dx1p >= dx2n || dx1n >= dx2p && dx1n >= dx2n;
        }
      };
      ClipperLib3.Clipper.prototype.GetBottomPt = function(pp) {
        var dups = null;
        var p = pp.Next;
        while (p !== pp) {
          if (p.Pt.Y > pp.Pt.Y) {
            pp = p;
            dups = null;
          } else if (p.Pt.Y === pp.Pt.Y && p.Pt.X <= pp.Pt.X) {
            if (p.Pt.X < pp.Pt.X) {
              dups = null;
              pp = p;
            } else {
              if (p.Next !== pp && p.Prev !== pp)
                dups = p;
            }
          }
          p = p.Next;
        }
        if (dups !== null) {
          while (dups !== p) {
            if (!this.FirstIsBottomPt(p, dups))
              pp = dups;
            dups = dups.Next;
            while (ClipperLib3.IntPoint.op_Inequality(dups.Pt, pp.Pt))
              dups = dups.Next;
          }
        }
        return pp;
      };
      ClipperLib3.Clipper.prototype.GetLowermostRec = function(outRec1, outRec2) {
        if (outRec1.BottomPt === null)
          outRec1.BottomPt = this.GetBottomPt(outRec1.Pts);
        if (outRec2.BottomPt === null)
          outRec2.BottomPt = this.GetBottomPt(outRec2.Pts);
        var bPt1 = outRec1.BottomPt;
        var bPt2 = outRec2.BottomPt;
        if (bPt1.Pt.Y > bPt2.Pt.Y)
          return outRec1;
        else if (bPt1.Pt.Y < bPt2.Pt.Y)
          return outRec2;
        else if (bPt1.Pt.X < bPt2.Pt.X)
          return outRec1;
        else if (bPt1.Pt.X > bPt2.Pt.X)
          return outRec2;
        else if (bPt1.Next === bPt1)
          return outRec2;
        else if (bPt2.Next === bPt2)
          return outRec1;
        else if (this.FirstIsBottomPt(bPt1, bPt2))
          return outRec1;
        else
          return outRec2;
      };
      ClipperLib3.Clipper.prototype.OutRec1RightOfOutRec2 = function(outRec1, outRec2) {
        do {
          outRec1 = outRec1.FirstLeft;
          if (outRec1 === outRec2)
            return true;
        } while (outRec1 !== null);
        return false;
      };
      ClipperLib3.Clipper.prototype.GetOutRec = function(idx) {
        var outrec = this.m_PolyOuts[idx];
        while (outrec !== this.m_PolyOuts[outrec.Idx])
          outrec = this.m_PolyOuts[outrec.Idx];
        return outrec;
      };
      ClipperLib3.Clipper.prototype.AppendPolygon = function(e1, e2) {
        var outRec1 = this.m_PolyOuts[e1.OutIdx];
        var outRec2 = this.m_PolyOuts[e2.OutIdx];
        var holeStateRec;
        if (this.OutRec1RightOfOutRec2(outRec1, outRec2))
          holeStateRec = outRec2;
        else if (this.OutRec1RightOfOutRec2(outRec2, outRec1))
          holeStateRec = outRec1;
        else
          holeStateRec = this.GetLowermostRec(outRec1, outRec2);
        var p1_lft = outRec1.Pts;
        var p1_rt = p1_lft.Prev;
        var p2_lft = outRec2.Pts;
        var p2_rt = p2_lft.Prev;
        if (e1.Side === ClipperLib3.EdgeSide.esLeft) {
          if (e2.Side === ClipperLib3.EdgeSide.esLeft) {
            this.ReversePolyPtLinks(p2_lft);
            p2_lft.Next = p1_lft;
            p1_lft.Prev = p2_lft;
            p1_rt.Next = p2_rt;
            p2_rt.Prev = p1_rt;
            outRec1.Pts = p2_rt;
          } else {
            p2_rt.Next = p1_lft;
            p1_lft.Prev = p2_rt;
            p2_lft.Prev = p1_rt;
            p1_rt.Next = p2_lft;
            outRec1.Pts = p2_lft;
          }
        } else {
          if (e2.Side === ClipperLib3.EdgeSide.esRight) {
            this.ReversePolyPtLinks(p2_lft);
            p1_rt.Next = p2_rt;
            p2_rt.Prev = p1_rt;
            p2_lft.Next = p1_lft;
            p1_lft.Prev = p2_lft;
          } else {
            p1_rt.Next = p2_lft;
            p2_lft.Prev = p1_rt;
            p1_lft.Prev = p2_rt;
            p2_rt.Next = p1_lft;
          }
        }
        outRec1.BottomPt = null;
        if (holeStateRec === outRec2) {
          if (outRec2.FirstLeft !== outRec1)
            outRec1.FirstLeft = outRec2.FirstLeft;
          outRec1.IsHole = outRec2.IsHole;
        }
        outRec2.Pts = null;
        outRec2.BottomPt = null;
        outRec2.FirstLeft = outRec1;
        var OKIdx = e1.OutIdx;
        var ObsoleteIdx = e2.OutIdx;
        e1.OutIdx = -1;
        e2.OutIdx = -1;
        var e = this.m_ActiveEdges;
        while (e !== null) {
          if (e.OutIdx === ObsoleteIdx) {
            e.OutIdx = OKIdx;
            e.Side = e1.Side;
            break;
          }
          e = e.NextInAEL;
        }
        outRec2.Idx = outRec1.Idx;
      };
      ClipperLib3.Clipper.prototype.ReversePolyPtLinks = function(pp) {
        if (pp === null)
          return;
        var pp1;
        var pp2;
        pp1 = pp;
        do {
          pp2 = pp1.Next;
          pp1.Next = pp1.Prev;
          pp1.Prev = pp2;
          pp1 = pp2;
        } while (pp1 !== pp);
      };
      ClipperLib3.Clipper.SwapSides = function(edge1, edge2) {
        var side = edge1.Side;
        edge1.Side = edge2.Side;
        edge2.Side = side;
      };
      ClipperLib3.Clipper.SwapPolyIndexes = function(edge1, edge2) {
        var outIdx = edge1.OutIdx;
        edge1.OutIdx = edge2.OutIdx;
        edge2.OutIdx = outIdx;
      };
      ClipperLib3.Clipper.prototype.IntersectEdges = function(e1, e2, pt) {
        var e1Contributing = e1.OutIdx >= 0;
        var e2Contributing = e2.OutIdx >= 0;
        if (ClipperLib3.use_xyz)
          this.SetZ(pt, e1, e2);
        if (ClipperLib3.use_lines) {
          if (e1.WindDelta === 0 || e2.WindDelta === 0) {
            if (e1.WindDelta === 0 && e2.WindDelta === 0) return;
            else if (e1.PolyTyp === e2.PolyTyp && e1.WindDelta !== e2.WindDelta && this.m_ClipType === ClipperLib3.ClipType.ctUnion) {
              if (e1.WindDelta === 0) {
                if (e2Contributing) {
                  this.AddOutPt(e1, pt);
                  if (e1Contributing)
                    e1.OutIdx = -1;
                }
              } else {
                if (e1Contributing) {
                  this.AddOutPt(e2, pt);
                  if (e2Contributing)
                    e2.OutIdx = -1;
                }
              }
            } else if (e1.PolyTyp !== e2.PolyTyp) {
              if (e1.WindDelta === 0 && Math.abs(e2.WindCnt) === 1 && (this.m_ClipType !== ClipperLib3.ClipType.ctUnion || e2.WindCnt2 === 0)) {
                this.AddOutPt(e1, pt);
                if (e1Contributing)
                  e1.OutIdx = -1;
              } else if (e2.WindDelta === 0 && Math.abs(e1.WindCnt) === 1 && (this.m_ClipType !== ClipperLib3.ClipType.ctUnion || e1.WindCnt2 === 0)) {
                this.AddOutPt(e2, pt);
                if (e2Contributing)
                  e2.OutIdx = -1;
              }
            }
            return;
          }
        }
        if (e1.PolyTyp === e2.PolyTyp) {
          if (this.IsEvenOddFillType(e1)) {
            var oldE1WindCnt = e1.WindCnt;
            e1.WindCnt = e2.WindCnt;
            e2.WindCnt = oldE1WindCnt;
          } else {
            if (e1.WindCnt + e2.WindDelta === 0)
              e1.WindCnt = -e1.WindCnt;
            else
              e1.WindCnt += e2.WindDelta;
            if (e2.WindCnt - e1.WindDelta === 0)
              e2.WindCnt = -e2.WindCnt;
            else
              e2.WindCnt -= e1.WindDelta;
          }
        } else {
          if (!this.IsEvenOddFillType(e2))
            e1.WindCnt2 += e2.WindDelta;
          else
            e1.WindCnt2 = e1.WindCnt2 === 0 ? 1 : 0;
          if (!this.IsEvenOddFillType(e1))
            e2.WindCnt2 -= e1.WindDelta;
          else
            e2.WindCnt2 = e2.WindCnt2 === 0 ? 1 : 0;
        }
        var e1FillType, e2FillType, e1FillType2, e2FillType2;
        if (e1.PolyTyp === ClipperLib3.PolyType.ptSubject) {
          e1FillType = this.m_SubjFillType;
          e1FillType2 = this.m_ClipFillType;
        } else {
          e1FillType = this.m_ClipFillType;
          e1FillType2 = this.m_SubjFillType;
        }
        if (e2.PolyTyp === ClipperLib3.PolyType.ptSubject) {
          e2FillType = this.m_SubjFillType;
          e2FillType2 = this.m_ClipFillType;
        } else {
          e2FillType = this.m_ClipFillType;
          e2FillType2 = this.m_SubjFillType;
        }
        var e1Wc, e2Wc;
        switch (e1FillType) {
          case ClipperLib3.PolyFillType.pftPositive:
            e1Wc = e1.WindCnt;
            break;
          case ClipperLib3.PolyFillType.pftNegative:
            e1Wc = -e1.WindCnt;
            break;
          default:
            e1Wc = Math.abs(e1.WindCnt);
            break;
        }
        switch (e2FillType) {
          case ClipperLib3.PolyFillType.pftPositive:
            e2Wc = e2.WindCnt;
            break;
          case ClipperLib3.PolyFillType.pftNegative:
            e2Wc = -e2.WindCnt;
            break;
          default:
            e2Wc = Math.abs(e2.WindCnt);
            break;
        }
        if (e1Contributing && e2Contributing) {
          if (e1Wc !== 0 && e1Wc !== 1 || e2Wc !== 0 && e2Wc !== 1 || e1.PolyTyp !== e2.PolyTyp && this.m_ClipType !== ClipperLib3.ClipType.ctXor) {
            this.AddLocalMaxPoly(e1, e2, pt);
          } else {
            this.AddOutPt(e1, pt);
            this.AddOutPt(e2, pt);
            ClipperLib3.Clipper.SwapSides(e1, e2);
            ClipperLib3.Clipper.SwapPolyIndexes(e1, e2);
          }
        } else if (e1Contributing) {
          if (e2Wc === 0 || e2Wc === 1) {
            this.AddOutPt(e1, pt);
            ClipperLib3.Clipper.SwapSides(e1, e2);
            ClipperLib3.Clipper.SwapPolyIndexes(e1, e2);
          }
        } else if (e2Contributing) {
          if (e1Wc === 0 || e1Wc === 1) {
            this.AddOutPt(e2, pt);
            ClipperLib3.Clipper.SwapSides(e1, e2);
            ClipperLib3.Clipper.SwapPolyIndexes(e1, e2);
          }
        } else if ((e1Wc === 0 || e1Wc === 1) && (e2Wc === 0 || e2Wc === 1)) {
          var e1Wc2, e2Wc2;
          switch (e1FillType2) {
            case ClipperLib3.PolyFillType.pftPositive:
              e1Wc2 = e1.WindCnt2;
              break;
            case ClipperLib3.PolyFillType.pftNegative:
              e1Wc2 = -e1.WindCnt2;
              break;
            default:
              e1Wc2 = Math.abs(e1.WindCnt2);
              break;
          }
          switch (e2FillType2) {
            case ClipperLib3.PolyFillType.pftPositive:
              e2Wc2 = e2.WindCnt2;
              break;
            case ClipperLib3.PolyFillType.pftNegative:
              e2Wc2 = -e2.WindCnt2;
              break;
            default:
              e2Wc2 = Math.abs(e2.WindCnt2);
              break;
          }
          if (e1.PolyTyp !== e2.PolyTyp) {
            this.AddLocalMinPoly(e1, e2, pt);
          } else if (e1Wc === 1 && e2Wc === 1)
            switch (this.m_ClipType) {
              case ClipperLib3.ClipType.ctIntersection:
                if (e1Wc2 > 0 && e2Wc2 > 0)
                  this.AddLocalMinPoly(e1, e2, pt);
                break;
              case ClipperLib3.ClipType.ctUnion:
                if (e1Wc2 <= 0 && e2Wc2 <= 0)
                  this.AddLocalMinPoly(e1, e2, pt);
                break;
              case ClipperLib3.ClipType.ctDifference:
                if (e1.PolyTyp === ClipperLib3.PolyType.ptClip && e1Wc2 > 0 && e2Wc2 > 0 || e1.PolyTyp === ClipperLib3.PolyType.ptSubject && e1Wc2 <= 0 && e2Wc2 <= 0)
                  this.AddLocalMinPoly(e1, e2, pt);
                break;
              case ClipperLib3.ClipType.ctXor:
                this.AddLocalMinPoly(e1, e2, pt);
                break;
            }
          else
            ClipperLib3.Clipper.SwapSides(e1, e2);
        }
      };
      ClipperLib3.Clipper.prototype.DeleteFromSEL = function(e) {
        var SelPrev = e.PrevInSEL;
        var SelNext = e.NextInSEL;
        if (SelPrev === null && SelNext === null && e !== this.m_SortedEdges)
          return;
        if (SelPrev !== null)
          SelPrev.NextInSEL = SelNext;
        else
          this.m_SortedEdges = SelNext;
        if (SelNext !== null)
          SelNext.PrevInSEL = SelPrev;
        e.NextInSEL = null;
        e.PrevInSEL = null;
      };
      ClipperLib3.Clipper.prototype.ProcessHorizontals = function() {
        var horzEdge = {};
        while (this.PopEdgeFromSEL(horzEdge)) {
          this.ProcessHorizontal(horzEdge.v);
        }
      };
      ClipperLib3.Clipper.prototype.GetHorzDirection = function(HorzEdge, $var) {
        if (HorzEdge.Bot.X < HorzEdge.Top.X) {
          $var.Left = HorzEdge.Bot.X;
          $var.Right = HorzEdge.Top.X;
          $var.Dir = ClipperLib3.Direction.dLeftToRight;
        } else {
          $var.Left = HorzEdge.Top.X;
          $var.Right = HorzEdge.Bot.X;
          $var.Dir = ClipperLib3.Direction.dRightToLeft;
        }
      };
      ClipperLib3.Clipper.prototype.ProcessHorizontal = function(horzEdge) {
        var $var = {
          Dir: null,
          Left: null,
          Right: null
        };
        this.GetHorzDirection(horzEdge, $var);
        var dir = $var.Dir;
        var horzLeft = $var.Left;
        var horzRight = $var.Right;
        var IsOpen = horzEdge.WindDelta === 0;
        var eLastHorz = horzEdge, eMaxPair = null;
        while (eLastHorz.NextInLML !== null && ClipperLib3.ClipperBase.IsHorizontal(eLastHorz.NextInLML))
          eLastHorz = eLastHorz.NextInLML;
        if (eLastHorz.NextInLML === null)
          eMaxPair = this.GetMaximaPair(eLastHorz);
        var currMax = this.m_Maxima;
        if (currMax !== null) {
          if (dir === ClipperLib3.Direction.dLeftToRight) {
            while (currMax !== null && currMax.X <= horzEdge.Bot.X) {
              currMax = currMax.Next;
            }
            if (currMax !== null && currMax.X >= eLastHorz.Top.X) {
              currMax = null;
            }
          } else {
            while (currMax.Next !== null && currMax.Next.X < horzEdge.Bot.X) {
              currMax = currMax.Next;
            }
            if (currMax.X <= eLastHorz.Top.X) {
              currMax = null;
            }
          }
        }
        var op1 = null;
        for (; ; ) {
          var IsLastHorz = horzEdge === eLastHorz;
          var e = this.GetNextInAEL(horzEdge, dir);
          while (e !== null) {
            if (currMax !== null) {
              if (dir === ClipperLib3.Direction.dLeftToRight) {
                while (currMax !== null && currMax.X < e.Curr.X) {
                  if (horzEdge.OutIdx >= 0 && !IsOpen) {
                    this.AddOutPt(horzEdge, new ClipperLib3.IntPoint2(currMax.X, horzEdge.Bot.Y));
                  }
                  currMax = currMax.Next;
                }
              } else {
                while (currMax !== null && currMax.X > e.Curr.X) {
                  if (horzEdge.OutIdx >= 0 && !IsOpen) {
                    this.AddOutPt(horzEdge, new ClipperLib3.IntPoint2(currMax.X, horzEdge.Bot.Y));
                  }
                  currMax = currMax.Prev;
                }
              }
            }
            if (dir === ClipperLib3.Direction.dLeftToRight && e.Curr.X > horzRight || dir === ClipperLib3.Direction.dRightToLeft && e.Curr.X < horzLeft) {
              break;
            }
            if (e.Curr.X === horzEdge.Top.X && horzEdge.NextInLML !== null && e.Dx < horzEdge.NextInLML.Dx)
              break;
            if (horzEdge.OutIdx >= 0 && !IsOpen) {
              if (ClipperLib3.use_xyz) {
                if (dir === ClipperLib3.Direction.dLeftToRight)
                  this.SetZ(e.Curr, horzEdge, e);
                else this.SetZ(e.Curr, e, horzEdge);
              }
              op1 = this.AddOutPt(horzEdge, e.Curr);
              var eNextHorz = this.m_SortedEdges;
              while (eNextHorz !== null) {
                if (eNextHorz.OutIdx >= 0 && this.HorzSegmentsOverlap(horzEdge.Bot.X, horzEdge.Top.X, eNextHorz.Bot.X, eNextHorz.Top.X)) {
                  var op2 = this.GetLastOutPt(eNextHorz);
                  this.AddJoin(op2, op1, eNextHorz.Top);
                }
                eNextHorz = eNextHorz.NextInSEL;
              }
              this.AddGhostJoin(op1, horzEdge.Bot);
            }
            if (e === eMaxPair && IsLastHorz) {
              if (horzEdge.OutIdx >= 0) {
                this.AddLocalMaxPoly(horzEdge, eMaxPair, horzEdge.Top);
              }
              this.DeleteFromAEL(horzEdge);
              this.DeleteFromAEL(eMaxPair);
              return;
            }
            if (dir === ClipperLib3.Direction.dLeftToRight) {
              var Pt = new ClipperLib3.IntPoint2(e.Curr.X, horzEdge.Curr.Y);
              this.IntersectEdges(horzEdge, e, Pt);
            } else {
              var Pt = new ClipperLib3.IntPoint2(e.Curr.X, horzEdge.Curr.Y);
              this.IntersectEdges(e, horzEdge, Pt);
            }
            var eNext = this.GetNextInAEL(e, dir);
            this.SwapPositionsInAEL(horzEdge, e);
            e = eNext;
          }
          if (horzEdge.NextInLML === null || !ClipperLib3.ClipperBase.IsHorizontal(horzEdge.NextInLML)) {
            break;
          }
          horzEdge = this.UpdateEdgeIntoAEL(horzEdge);
          if (horzEdge.OutIdx >= 0) {
            this.AddOutPt(horzEdge, horzEdge.Bot);
          }
          $var = {
            Dir: dir,
            Left: horzLeft,
            Right: horzRight
          };
          this.GetHorzDirection(horzEdge, $var);
          dir = $var.Dir;
          horzLeft = $var.Left;
          horzRight = $var.Right;
        }
        if (horzEdge.OutIdx >= 0 && op1 === null) {
          op1 = this.GetLastOutPt(horzEdge);
          var eNextHorz = this.m_SortedEdges;
          while (eNextHorz !== null) {
            if (eNextHorz.OutIdx >= 0 && this.HorzSegmentsOverlap(horzEdge.Bot.X, horzEdge.Top.X, eNextHorz.Bot.X, eNextHorz.Top.X)) {
              var op2 = this.GetLastOutPt(eNextHorz);
              this.AddJoin(op2, op1, eNextHorz.Top);
            }
            eNextHorz = eNextHorz.NextInSEL;
          }
          this.AddGhostJoin(op1, horzEdge.Top);
        }
        if (horzEdge.NextInLML !== null) {
          if (horzEdge.OutIdx >= 0) {
            op1 = this.AddOutPt(horzEdge, horzEdge.Top);
            horzEdge = this.UpdateEdgeIntoAEL(horzEdge);
            if (horzEdge.WindDelta === 0) {
              return;
            }
            var ePrev = horzEdge.PrevInAEL;
            var eNext = horzEdge.NextInAEL;
            if (ePrev !== null && ePrev.Curr.X === horzEdge.Bot.X && ePrev.Curr.Y === horzEdge.Bot.Y && ePrev.WindDelta === 0 && (ePrev.OutIdx >= 0 && ePrev.Curr.Y > ePrev.Top.Y && ClipperLib3.ClipperBase.SlopesEqual3(horzEdge, ePrev, this.m_UseFullRange))) {
              var op2 = this.AddOutPt(ePrev, horzEdge.Bot);
              this.AddJoin(op1, op2, horzEdge.Top);
            } else if (eNext !== null && eNext.Curr.X === horzEdge.Bot.X && eNext.Curr.Y === horzEdge.Bot.Y && eNext.WindDelta !== 0 && eNext.OutIdx >= 0 && eNext.Curr.Y > eNext.Top.Y && ClipperLib3.ClipperBase.SlopesEqual3(horzEdge, eNext, this.m_UseFullRange)) {
              var op2 = this.AddOutPt(eNext, horzEdge.Bot);
              this.AddJoin(op1, op2, horzEdge.Top);
            }
          } else {
            horzEdge = this.UpdateEdgeIntoAEL(horzEdge);
          }
        } else {
          if (horzEdge.OutIdx >= 0) {
            this.AddOutPt(horzEdge, horzEdge.Top);
          }
          this.DeleteFromAEL(horzEdge);
        }
      };
      ClipperLib3.Clipper.prototype.GetNextInAEL = function(e, Direction) {
        return Direction === ClipperLib3.Direction.dLeftToRight ? e.NextInAEL : e.PrevInAEL;
      };
      ClipperLib3.Clipper.prototype.IsMinima = function(e) {
        return e !== null && e.Prev.NextInLML !== e && e.Next.NextInLML !== e;
      };
      ClipperLib3.Clipper.prototype.IsMaxima = function(e, Y) {
        return e !== null && e.Top.Y === Y && e.NextInLML === null;
      };
      ClipperLib3.Clipper.prototype.IsIntermediate = function(e, Y) {
        return e.Top.Y === Y && e.NextInLML !== null;
      };
      ClipperLib3.Clipper.prototype.GetMaximaPair = function(e) {
        if (ClipperLib3.IntPoint.op_Equality(e.Next.Top, e.Top) && e.Next.NextInLML === null) {
          return e.Next;
        } else {
          if (ClipperLib3.IntPoint.op_Equality(e.Prev.Top, e.Top) && e.Prev.NextInLML === null) {
            return e.Prev;
          } else {
            return null;
          }
        }
      };
      ClipperLib3.Clipper.prototype.GetMaximaPairEx = function(e) {
        var result = this.GetMaximaPair(e);
        if (result === null || result.OutIdx === ClipperLib3.ClipperBase.Skip || result.NextInAEL === result.PrevInAEL && !ClipperLib3.ClipperBase.IsHorizontal(result)) {
          return null;
        }
        return result;
      };
      ClipperLib3.Clipper.prototype.ProcessIntersections = function(topY) {
        if (this.m_ActiveEdges === null)
          return true;
        try {
          this.BuildIntersectList(topY);
          if (this.m_IntersectList.length === 0)
            return true;
          if (this.m_IntersectList.length === 1 || this.FixupIntersectionOrder())
            this.ProcessIntersectList();
          else
            return false;
        } catch ($$e2) {
          this.m_SortedEdges = null;
          this.m_IntersectList.length = 0;
          ClipperLib3.Error("ProcessIntersections error");
        }
        this.m_SortedEdges = null;
        return true;
      };
      ClipperLib3.Clipper.prototype.BuildIntersectList = function(topY) {
        if (this.m_ActiveEdges === null)
          return;
        var e = this.m_ActiveEdges;
        this.m_SortedEdges = e;
        while (e !== null) {
          e.PrevInSEL = e.PrevInAEL;
          e.NextInSEL = e.NextInAEL;
          e.Curr.X = ClipperLib3.Clipper.TopX(e, topY);
          e = e.NextInAEL;
        }
        var isModified = true;
        while (isModified && this.m_SortedEdges !== null) {
          isModified = false;
          e = this.m_SortedEdges;
          while (e.NextInSEL !== null) {
            var eNext = e.NextInSEL;
            var pt = new ClipperLib3.IntPoint0();
            if (e.Curr.X > eNext.Curr.X) {
              this.IntersectPoint(e, eNext, pt);
              if (pt.Y < topY) {
                pt = new ClipperLib3.IntPoint2(ClipperLib3.Clipper.TopX(e, topY), topY);
              }
              var newNode = new ClipperLib3.IntersectNode();
              newNode.Edge1 = e;
              newNode.Edge2 = eNext;
              newNode.Pt.X = pt.X;
              newNode.Pt.Y = pt.Y;
              if (ClipperLib3.use_xyz) newNode.Pt.Z = pt.Z;
              this.m_IntersectList.push(newNode);
              this.SwapPositionsInSEL(e, eNext);
              isModified = true;
            } else
              e = eNext;
          }
          if (e.PrevInSEL !== null)
            e.PrevInSEL.NextInSEL = null;
          else
            break;
        }
        this.m_SortedEdges = null;
      };
      ClipperLib3.Clipper.prototype.EdgesAdjacent = function(inode) {
        return inode.Edge1.NextInSEL === inode.Edge2 || inode.Edge1.PrevInSEL === inode.Edge2;
      };
      ClipperLib3.Clipper.IntersectNodeSort = function(node1, node2) {
        return node2.Pt.Y - node1.Pt.Y;
      };
      ClipperLib3.Clipper.prototype.FixupIntersectionOrder = function() {
        this.m_IntersectList.sort(this.m_IntersectNodeComparer);
        this.CopyAELToSEL();
        var cnt = this.m_IntersectList.length;
        for (var i = 0; i < cnt; i++) {
          if (!this.EdgesAdjacent(this.m_IntersectList[i])) {
            var j = i + 1;
            while (j < cnt && !this.EdgesAdjacent(this.m_IntersectList[j]))
              j++;
            if (j === cnt)
              return false;
            var tmp = this.m_IntersectList[i];
            this.m_IntersectList[i] = this.m_IntersectList[j];
            this.m_IntersectList[j] = tmp;
          }
          this.SwapPositionsInSEL(this.m_IntersectList[i].Edge1, this.m_IntersectList[i].Edge2);
        }
        return true;
      };
      ClipperLib3.Clipper.prototype.ProcessIntersectList = function() {
        for (var i = 0, ilen = this.m_IntersectList.length; i < ilen; i++) {
          var iNode = this.m_IntersectList[i];
          this.IntersectEdges(iNode.Edge1, iNode.Edge2, iNode.Pt);
          this.SwapPositionsInAEL(iNode.Edge1, iNode.Edge2);
        }
        this.m_IntersectList.length = 0;
      };
      var R1 = function(a) {
        return a < 0 ? Math.ceil(a - 0.5) : Math.round(a);
      };
      var R2 = function(a) {
        return a < 0 ? Math.ceil(a - 0.5) : Math.floor(a + 0.5);
      };
      var R3 = function(a) {
        return a < 0 ? -Math.round(Math.abs(a)) : Math.round(a);
      };
      var R4 = function(a) {
        if (a < 0) {
          a -= 0.5;
          return a < -2147483648 ? Math.ceil(a) : a | 0;
        } else {
          a += 0.5;
          return a > 2147483647 ? Math.floor(a) : a | 0;
        }
      };
      if (browser.msie) ClipperLib3.Clipper.Round = R1;
      else if (browser.chromium) ClipperLib3.Clipper.Round = R3;
      else if (browser.safari) ClipperLib3.Clipper.Round = R4;
      else ClipperLib3.Clipper.Round = R2;
      ClipperLib3.Clipper.TopX = function(edge, currentY) {
        if (currentY === edge.Top.Y)
          return edge.Top.X;
        return edge.Bot.X + ClipperLib3.Clipper.Round(edge.Dx * (currentY - edge.Bot.Y));
      };
      ClipperLib3.Clipper.prototype.IntersectPoint = function(edge1, edge2, ip) {
        ip.X = 0;
        ip.Y = 0;
        var b1, b2;
        if (edge1.Dx === edge2.Dx) {
          ip.Y = edge1.Curr.Y;
          ip.X = ClipperLib3.Clipper.TopX(edge1, ip.Y);
          return;
        }
        if (edge1.Delta.X === 0) {
          ip.X = edge1.Bot.X;
          if (ClipperLib3.ClipperBase.IsHorizontal(edge2)) {
            ip.Y = edge2.Bot.Y;
          } else {
            b2 = edge2.Bot.Y - edge2.Bot.X / edge2.Dx;
            ip.Y = ClipperLib3.Clipper.Round(ip.X / edge2.Dx + b2);
          }
        } else if (edge2.Delta.X === 0) {
          ip.X = edge2.Bot.X;
          if (ClipperLib3.ClipperBase.IsHorizontal(edge1)) {
            ip.Y = edge1.Bot.Y;
          } else {
            b1 = edge1.Bot.Y - edge1.Bot.X / edge1.Dx;
            ip.Y = ClipperLib3.Clipper.Round(ip.X / edge1.Dx + b1);
          }
        } else {
          b1 = edge1.Bot.X - edge1.Bot.Y * edge1.Dx;
          b2 = edge2.Bot.X - edge2.Bot.Y * edge2.Dx;
          var q = (b2 - b1) / (edge1.Dx - edge2.Dx);
          ip.Y = ClipperLib3.Clipper.Round(q);
          if (Math.abs(edge1.Dx) < Math.abs(edge2.Dx))
            ip.X = ClipperLib3.Clipper.Round(edge1.Dx * q + b1);
          else
            ip.X = ClipperLib3.Clipper.Round(edge2.Dx * q + b2);
        }
        if (ip.Y < edge1.Top.Y || ip.Y < edge2.Top.Y) {
          if (edge1.Top.Y > edge2.Top.Y) {
            ip.Y = edge1.Top.Y;
            ip.X = ClipperLib3.Clipper.TopX(edge2, edge1.Top.Y);
            return ip.X < edge1.Top.X;
          } else
            ip.Y = edge2.Top.Y;
          if (Math.abs(edge1.Dx) < Math.abs(edge2.Dx))
            ip.X = ClipperLib3.Clipper.TopX(edge1, ip.Y);
          else
            ip.X = ClipperLib3.Clipper.TopX(edge2, ip.Y);
        }
        if (ip.Y > edge1.Curr.Y) {
          ip.Y = edge1.Curr.Y;
          if (Math.abs(edge1.Dx) > Math.abs(edge2.Dx))
            ip.X = ClipperLib3.Clipper.TopX(edge2, ip.Y);
          else
            ip.X = ClipperLib3.Clipper.TopX(edge1, ip.Y);
        }
      };
      ClipperLib3.Clipper.prototype.ProcessEdgesAtTopOfScanbeam = function(topY) {
        var e = this.m_ActiveEdges;
        while (e !== null) {
          var IsMaximaEdge = this.IsMaxima(e, topY);
          if (IsMaximaEdge) {
            var eMaxPair = this.GetMaximaPairEx(e);
            IsMaximaEdge = eMaxPair === null || !ClipperLib3.ClipperBase.IsHorizontal(eMaxPair);
          }
          if (IsMaximaEdge) {
            if (this.StrictlySimple) {
              this.InsertMaxima(e.Top.X);
            }
            var ePrev = e.PrevInAEL;
            this.DoMaxima(e);
            if (ePrev === null)
              e = this.m_ActiveEdges;
            else
              e = ePrev.NextInAEL;
          } else {
            if (this.IsIntermediate(e, topY) && ClipperLib3.ClipperBase.IsHorizontal(e.NextInLML)) {
              e = this.UpdateEdgeIntoAEL(e);
              if (e.OutIdx >= 0)
                this.AddOutPt(e, e.Bot);
              this.AddEdgeToSEL(e);
            } else {
              e.Curr.X = ClipperLib3.Clipper.TopX(e, topY);
              e.Curr.Y = topY;
            }
            if (ClipperLib3.use_xyz) {
              if (e.Top.Y === topY) e.Curr.Z = e.Top.Z;
              else if (e.Bot.Y === topY) e.Curr.Z = e.Bot.Z;
              else e.Curr.Z = 0;
            }
            if (this.StrictlySimple) {
              var ePrev = e.PrevInAEL;
              if (e.OutIdx >= 0 && e.WindDelta !== 0 && ePrev !== null && ePrev.OutIdx >= 0 && ePrev.Curr.X === e.Curr.X && ePrev.WindDelta !== 0) {
                var ip = new ClipperLib3.IntPoint1(e.Curr);
                if (ClipperLib3.use_xyz) {
                  this.SetZ(ip, ePrev, e);
                }
                var op = this.AddOutPt(ePrev, ip);
                var op2 = this.AddOutPt(e, ip);
                this.AddJoin(op, op2, ip);
              }
            }
            e = e.NextInAEL;
          }
        }
        this.ProcessHorizontals();
        this.m_Maxima = null;
        e = this.m_ActiveEdges;
        while (e !== null) {
          if (this.IsIntermediate(e, topY)) {
            var op = null;
            if (e.OutIdx >= 0)
              op = this.AddOutPt(e, e.Top);
            e = this.UpdateEdgeIntoAEL(e);
            var ePrev = e.PrevInAEL;
            var eNext = e.NextInAEL;
            if (ePrev !== null && ePrev.Curr.X === e.Bot.X && ePrev.Curr.Y === e.Bot.Y && op !== null && ePrev.OutIdx >= 0 && ePrev.Curr.Y === ePrev.Top.Y && ClipperLib3.ClipperBase.SlopesEqual5(e.Curr, e.Top, ePrev.Curr, ePrev.Top, this.m_UseFullRange) && e.WindDelta !== 0 && ePrev.WindDelta !== 0) {
              var op2 = this.AddOutPt(ePrev2, e.Bot);
              this.AddJoin(op, op2, e.Top);
            } else if (eNext !== null && eNext.Curr.X === e.Bot.X && eNext.Curr.Y === e.Bot.Y && op !== null && eNext.OutIdx >= 0 && eNext.Curr.Y === eNext.Top.Y && ClipperLib3.ClipperBase.SlopesEqual5(e.Curr, e.Top, eNext.Curr, eNext.Top, this.m_UseFullRange) && e.WindDelta !== 0 && eNext.WindDelta !== 0) {
              var op2 = this.AddOutPt(eNext, e.Bot);
              this.AddJoin(op, op2, e.Top);
            }
          }
          e = e.NextInAEL;
        }
      };
      ClipperLib3.Clipper.prototype.DoMaxima = function(e) {
        var eMaxPair = this.GetMaximaPairEx(e);
        if (eMaxPair === null) {
          if (e.OutIdx >= 0)
            this.AddOutPt(e, e.Top);
          this.DeleteFromAEL(e);
          return;
        }
        var eNext = e.NextInAEL;
        while (eNext !== null && eNext !== eMaxPair) {
          this.IntersectEdges(e, eNext, e.Top);
          this.SwapPositionsInAEL(e, eNext);
          eNext = e.NextInAEL;
        }
        if (e.OutIdx === -1 && eMaxPair.OutIdx === -1) {
          this.DeleteFromAEL(e);
          this.DeleteFromAEL(eMaxPair);
        } else if (e.OutIdx >= 0 && eMaxPair.OutIdx >= 0) {
          if (e.OutIdx >= 0) this.AddLocalMaxPoly(e, eMaxPair, e.Top);
          this.DeleteFromAEL(e);
          this.DeleteFromAEL(eMaxPair);
        } else if (ClipperLib3.use_lines && e.WindDelta === 0) {
          if (e.OutIdx >= 0) {
            this.AddOutPt(e, e.Top);
            e.OutIdx = ClipperLib3.ClipperBase.Unassigned;
          }
          this.DeleteFromAEL(e);
          if (eMaxPair.OutIdx >= 0) {
            this.AddOutPt(eMaxPair, e.Top);
            eMaxPair.OutIdx = ClipperLib3.ClipperBase.Unassigned;
          }
          this.DeleteFromAEL(eMaxPair);
        } else
          ClipperLib3.Error("DoMaxima error");
      };
      ClipperLib3.Clipper.ReversePaths = function(polys) {
        for (var i = 0, len = polys.length; i < len; i++)
          polys[i].reverse();
      };
      ClipperLib3.Clipper.Orientation = function(poly) {
        return ClipperLib3.Clipper.Area(poly) >= 0;
      };
      ClipperLib3.Clipper.prototype.PointCount = function(pts) {
        if (pts === null)
          return 0;
        var result = 0;
        var p = pts;
        do {
          result++;
          p = p.Next;
        } while (p !== pts);
        return result;
      };
      ClipperLib3.Clipper.prototype.BuildResult = function(polyg) {
        ClipperLib3.Clear(polyg);
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          var outRec = this.m_PolyOuts[i];
          if (outRec.Pts === null)
            continue;
          var p = outRec.Pts.Prev;
          var cnt = this.PointCount(p);
          if (cnt < 2)
            continue;
          var pg = new Array(cnt);
          for (var j = 0; j < cnt; j++) {
            pg[j] = p.Pt;
            p = p.Prev;
          }
          polyg.push(pg);
        }
      };
      ClipperLib3.Clipper.prototype.BuildResult2 = function(polytree) {
        polytree.Clear();
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          var outRec = this.m_PolyOuts[i];
          var cnt = this.PointCount(outRec.Pts);
          if (outRec.IsOpen && cnt < 2 || !outRec.IsOpen && cnt < 3)
            continue;
          this.FixHoleLinkage(outRec);
          var pn = new ClipperLib3.PolyNode();
          polytree.m_AllPolys.push(pn);
          outRec.PolyNode = pn;
          pn.m_polygon.length = cnt;
          var op = outRec.Pts.Prev;
          for (var j = 0; j < cnt; j++) {
            pn.m_polygon[j] = op.Pt;
            op = op.Prev;
          }
        }
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          var outRec = this.m_PolyOuts[i];
          if (outRec.PolyNode === null)
            continue;
          else if (outRec.IsOpen) {
            outRec.PolyNode.IsOpen = true;
            polytree.AddChild(outRec.PolyNode);
          } else if (outRec.FirstLeft !== null && outRec.FirstLeft.PolyNode !== null)
            outRec.FirstLeft.PolyNode.AddChild(outRec.PolyNode);
          else
            polytree.AddChild(outRec.PolyNode);
        }
      };
      ClipperLib3.Clipper.prototype.FixupOutPolyline = function(outRec) {
        var pp = outRec.Pts;
        var lastPP = pp.Prev;
        while (pp !== lastPP) {
          pp = pp.Next;
          if (ClipperLib3.IntPoint.op_Equality(pp.Pt, pp.Prev.Pt)) {
            if (pp === lastPP) {
              lastPP = pp.Prev;
            }
            var tmpPP = pp.Prev;
            tmpPP.Next = pp.Next;
            pp.Next.Prev = tmpPP;
            pp = tmpPP;
          }
        }
        if (pp === pp.Prev) {
          outRec.Pts = null;
        }
      };
      ClipperLib3.Clipper.prototype.FixupOutPolygon = function(outRec) {
        var lastOK = null;
        outRec.BottomPt = null;
        var pp = outRec.Pts;
        var preserveCol = this.PreserveCollinear || this.StrictlySimple;
        for (; ; ) {
          if (pp.Prev === pp || pp.Prev === pp.Next) {
            outRec.Pts = null;
            return;
          }
          if (ClipperLib3.IntPoint.op_Equality(pp.Pt, pp.Next.Pt) || ClipperLib3.IntPoint.op_Equality(pp.Pt, pp.Prev.Pt) || ClipperLib3.ClipperBase.SlopesEqual4(pp.Prev.Pt, pp.Pt, pp.Next.Pt, this.m_UseFullRange) && (!preserveCol || !this.Pt2IsBetweenPt1AndPt3(pp.Prev.Pt, pp.Pt, pp.Next.Pt))) {
            lastOK = null;
            pp.Prev.Next = pp.Next;
            pp.Next.Prev = pp.Prev;
            pp = pp.Prev;
          } else if (pp === lastOK)
            break;
          else {
            if (lastOK === null)
              lastOK = pp;
            pp = pp.Next;
          }
        }
        outRec.Pts = pp;
      };
      ClipperLib3.Clipper.prototype.DupOutPt = function(outPt, InsertAfter) {
        var result = new ClipperLib3.OutPt();
        result.Pt.X = outPt.Pt.X;
        result.Pt.Y = outPt.Pt.Y;
        if (ClipperLib3.use_xyz) result.Pt.Z = outPt.Pt.Z;
        result.Idx = outPt.Idx;
        if (InsertAfter) {
          result.Next = outPt.Next;
          result.Prev = outPt;
          outPt.Next.Prev = result;
          outPt.Next = result;
        } else {
          result.Prev = outPt.Prev;
          result.Next = outPt;
          outPt.Prev.Next = result;
          outPt.Prev = result;
        }
        return result;
      };
      ClipperLib3.Clipper.prototype.GetOverlap = function(a1, a2, b1, b2, $val) {
        if (a1 < a2) {
          if (b1 < b2) {
            $val.Left = Math.max(a1, b1);
            $val.Right = Math.min(a2, b2);
          } else {
            $val.Left = Math.max(a1, b2);
            $val.Right = Math.min(a2, b1);
          }
        } else {
          if (b1 < b2) {
            $val.Left = Math.max(a2, b1);
            $val.Right = Math.min(a1, b2);
          } else {
            $val.Left = Math.max(a2, b2);
            $val.Right = Math.min(a1, b1);
          }
        }
        return $val.Left < $val.Right;
      };
      ClipperLib3.Clipper.prototype.JoinHorz = function(op1, op1b, op2, op2b, Pt, DiscardLeft) {
        var Dir1 = op1.Pt.X > op1b.Pt.X ? ClipperLib3.Direction.dRightToLeft : ClipperLib3.Direction.dLeftToRight;
        var Dir2 = op2.Pt.X > op2b.Pt.X ? ClipperLib3.Direction.dRightToLeft : ClipperLib3.Direction.dLeftToRight;
        if (Dir1 === Dir2)
          return false;
        if (Dir1 === ClipperLib3.Direction.dLeftToRight) {
          while (op1.Next.Pt.X <= Pt.X && op1.Next.Pt.X >= op1.Pt.X && op1.Next.Pt.Y === Pt.Y)
            op1 = op1.Next;
          if (DiscardLeft && op1.Pt.X !== Pt.X)
            op1 = op1.Next;
          op1b = this.DupOutPt(op1, !DiscardLeft);
          if (ClipperLib3.IntPoint.op_Inequality(op1b.Pt, Pt)) {
            op1 = op1b;
            op1.Pt.X = Pt.X;
            op1.Pt.Y = Pt.Y;
            if (ClipperLib3.use_xyz) op1.Pt.Z = Pt.Z;
            op1b = this.DupOutPt(op1, !DiscardLeft);
          }
        } else {
          while (op1.Next.Pt.X >= Pt.X && op1.Next.Pt.X <= op1.Pt.X && op1.Next.Pt.Y === Pt.Y)
            op1 = op1.Next;
          if (!DiscardLeft && op1.Pt.X !== Pt.X)
            op1 = op1.Next;
          op1b = this.DupOutPt(op1, DiscardLeft);
          if (ClipperLib3.IntPoint.op_Inequality(op1b.Pt, Pt)) {
            op1 = op1b;
            op1.Pt.X = Pt.X;
            op1.Pt.Y = Pt.Y;
            if (ClipperLib3.use_xyz) op1.Pt.Z = Pt.Z;
            op1b = this.DupOutPt(op1, DiscardLeft);
          }
        }
        if (Dir2 === ClipperLib3.Direction.dLeftToRight) {
          while (op2.Next.Pt.X <= Pt.X && op2.Next.Pt.X >= op2.Pt.X && op2.Next.Pt.Y === Pt.Y)
            op2 = op2.Next;
          if (DiscardLeft && op2.Pt.X !== Pt.X)
            op2 = op2.Next;
          op2b = this.DupOutPt(op2, !DiscardLeft);
          if (ClipperLib3.IntPoint.op_Inequality(op2b.Pt, Pt)) {
            op2 = op2b;
            op2.Pt.X = Pt.X;
            op2.Pt.Y = Pt.Y;
            if (ClipperLib3.use_xyz) op2.Pt.Z = Pt.Z;
            op2b = this.DupOutPt(op2, !DiscardLeft);
          }
        } else {
          while (op2.Next.Pt.X >= Pt.X && op2.Next.Pt.X <= op2.Pt.X && op2.Next.Pt.Y === Pt.Y)
            op2 = op2.Next;
          if (!DiscardLeft && op2.Pt.X !== Pt.X)
            op2 = op2.Next;
          op2b = this.DupOutPt(op2, DiscardLeft);
          if (ClipperLib3.IntPoint.op_Inequality(op2b.Pt, Pt)) {
            op2 = op2b;
            op2.Pt.X = Pt.X;
            op2.Pt.Y = Pt.Y;
            if (ClipperLib3.use_xyz) op2.Pt.Z = Pt.Z;
            op2b = this.DupOutPt(op2, DiscardLeft);
          }
        }
        if (Dir1 === ClipperLib3.Direction.dLeftToRight === DiscardLeft) {
          op1.Prev = op2;
          op2.Next = op1;
          op1b.Next = op2b;
          op2b.Prev = op1b;
        } else {
          op1.Next = op2;
          op2.Prev = op1;
          op1b.Prev = op2b;
          op2b.Next = op1b;
        }
        return true;
      };
      ClipperLib3.Clipper.prototype.JoinPoints = function(j, outRec1, outRec2) {
        var op1 = j.OutPt1, op1b = new ClipperLib3.OutPt();
        var op2 = j.OutPt2, op2b = new ClipperLib3.OutPt();
        var isHorizontal = j.OutPt1.Pt.Y === j.OffPt.Y;
        if (isHorizontal && ClipperLib3.IntPoint.op_Equality(j.OffPt, j.OutPt1.Pt) && ClipperLib3.IntPoint.op_Equality(j.OffPt, j.OutPt2.Pt)) {
          if (outRec1 !== outRec2) return false;
          op1b = j.OutPt1.Next;
          while (op1b !== op1 && ClipperLib3.IntPoint.op_Equality(op1b.Pt, j.OffPt))
            op1b = op1b.Next;
          var reverse1 = op1b.Pt.Y > j.OffPt.Y;
          op2b = j.OutPt2.Next;
          while (op2b !== op2 && ClipperLib3.IntPoint.op_Equality(op2b.Pt, j.OffPt))
            op2b = op2b.Next;
          var reverse2 = op2b.Pt.Y > j.OffPt.Y;
          if (reverse1 === reverse2)
            return false;
          if (reverse1) {
            op1b = this.DupOutPt(op1, false);
            op2b = this.DupOutPt(op2, true);
            op1.Prev = op2;
            op2.Next = op1;
            op1b.Next = op2b;
            op2b.Prev = op1b;
            j.OutPt1 = op1;
            j.OutPt2 = op1b;
            return true;
          } else {
            op1b = this.DupOutPt(op1, true);
            op2b = this.DupOutPt(op2, false);
            op1.Next = op2;
            op2.Prev = op1;
            op1b.Prev = op2b;
            op2b.Next = op1b;
            j.OutPt1 = op1;
            j.OutPt2 = op1b;
            return true;
          }
        } else if (isHorizontal) {
          op1b = op1;
          while (op1.Prev.Pt.Y === op1.Pt.Y && op1.Prev !== op1b && op1.Prev !== op2)
            op1 = op1.Prev;
          while (op1b.Next.Pt.Y === op1b.Pt.Y && op1b.Next !== op1 && op1b.Next !== op2)
            op1b = op1b.Next;
          if (op1b.Next === op1 || op1b.Next === op2)
            return false;
          op2b = op2;
          while (op2.Prev.Pt.Y === op2.Pt.Y && op2.Prev !== op2b && op2.Prev !== op1b)
            op2 = op2.Prev;
          while (op2b.Next.Pt.Y === op2b.Pt.Y && op2b.Next !== op2 && op2b.Next !== op1)
            op2b = op2b.Next;
          if (op2b.Next === op2 || op2b.Next === op1)
            return false;
          var $val = {
            Left: null,
            Right: null
          };
          if (!this.GetOverlap(op1.Pt.X, op1b.Pt.X, op2.Pt.X, op2b.Pt.X, $val))
            return false;
          var Left = $val.Left;
          var Right = $val.Right;
          var Pt = new ClipperLib3.IntPoint0();
          var DiscardLeftSide;
          if (op1.Pt.X >= Left && op1.Pt.X <= Right) {
            Pt.X = op1.Pt.X;
            Pt.Y = op1.Pt.Y;
            if (ClipperLib3.use_xyz) Pt.Z = op1.Pt.Z;
            DiscardLeftSide = op1.Pt.X > op1b.Pt.X;
          } else if (op2.Pt.X >= Left && op2.Pt.X <= Right) {
            Pt.X = op2.Pt.X;
            Pt.Y = op2.Pt.Y;
            if (ClipperLib3.use_xyz) Pt.Z = op2.Pt.Z;
            DiscardLeftSide = op2.Pt.X > op2b.Pt.X;
          } else if (op1b.Pt.X >= Left && op1b.Pt.X <= Right) {
            Pt.X = op1b.Pt.X;
            Pt.Y = op1b.Pt.Y;
            if (ClipperLib3.use_xyz) Pt.Z = op1b.Pt.Z;
            DiscardLeftSide = op1b.Pt.X > op1.Pt.X;
          } else {
            Pt.X = op2b.Pt.X;
            Pt.Y = op2b.Pt.Y;
            if (ClipperLib3.use_xyz) Pt.Z = op2b.Pt.Z;
            DiscardLeftSide = op2b.Pt.X > op2.Pt.X;
          }
          j.OutPt1 = op1;
          j.OutPt2 = op2;
          return this.JoinHorz(op1, op1b, op2, op2b, Pt, DiscardLeftSide);
        } else {
          op1b = op1.Next;
          while (ClipperLib3.IntPoint.op_Equality(op1b.Pt, op1.Pt) && op1b !== op1)
            op1b = op1b.Next;
          var Reverse1 = op1b.Pt.Y > op1.Pt.Y || !ClipperLib3.ClipperBase.SlopesEqual4(op1.Pt, op1b.Pt, j.OffPt, this.m_UseFullRange);
          if (Reverse1) {
            op1b = op1.Prev;
            while (ClipperLib3.IntPoint.op_Equality(op1b.Pt, op1.Pt) && op1b !== op1)
              op1b = op1b.Prev;
            if (op1b.Pt.Y > op1.Pt.Y || !ClipperLib3.ClipperBase.SlopesEqual4(op1.Pt, op1b.Pt, j.OffPt, this.m_UseFullRange))
              return false;
          }
          op2b = op2.Next;
          while (ClipperLib3.IntPoint.op_Equality(op2b.Pt, op2.Pt) && op2b !== op2)
            op2b = op2b.Next;
          var Reverse2 = op2b.Pt.Y > op2.Pt.Y || !ClipperLib3.ClipperBase.SlopesEqual4(op2.Pt, op2b.Pt, j.OffPt, this.m_UseFullRange);
          if (Reverse2) {
            op2b = op2.Prev;
            while (ClipperLib3.IntPoint.op_Equality(op2b.Pt, op2.Pt) && op2b !== op2)
              op2b = op2b.Prev;
            if (op2b.Pt.Y > op2.Pt.Y || !ClipperLib3.ClipperBase.SlopesEqual4(op2.Pt, op2b.Pt, j.OffPt, this.m_UseFullRange))
              return false;
          }
          if (op1b === op1 || op2b === op2 || op1b === op2b || outRec1 === outRec2 && Reverse1 === Reverse2)
            return false;
          if (Reverse1) {
            op1b = this.DupOutPt(op1, false);
            op2b = this.DupOutPt(op2, true);
            op1.Prev = op2;
            op2.Next = op1;
            op1b.Next = op2b;
            op2b.Prev = op1b;
            j.OutPt1 = op1;
            j.OutPt2 = op1b;
            return true;
          } else {
            op1b = this.DupOutPt(op1, true);
            op2b = this.DupOutPt(op2, false);
            op1.Next = op2;
            op2.Prev = op1;
            op1b.Prev = op2b;
            op2b.Next = op1b;
            j.OutPt1 = op1;
            j.OutPt2 = op1b;
            return true;
          }
        }
      };
      ClipperLib3.Clipper.GetBounds = function(paths) {
        var i = 0, cnt = paths.length;
        while (i < cnt && paths[i].length === 0) i++;
        if (i === cnt) return new ClipperLib3.IntRect(0, 0, 0, 0);
        var result = new ClipperLib3.IntRect();
        result.left = paths[i][0].X;
        result.right = result.left;
        result.top = paths[i][0].Y;
        result.bottom = result.top;
        for (; i < cnt; i++)
          for (var j = 0, jlen = paths[i].length; j < jlen; j++) {
            if (paths[i][j].X < result.left) result.left = paths[i][j].X;
            else if (paths[i][j].X > result.right) result.right = paths[i][j].X;
            if (paths[i][j].Y < result.top) result.top = paths[i][j].Y;
            else if (paths[i][j].Y > result.bottom) result.bottom = paths[i][j].Y;
          }
        return result;
      };
      ClipperLib3.Clipper.prototype.GetBounds2 = function(ops) {
        var opStart = ops;
        var result = new ClipperLib3.IntRect();
        result.left = ops.Pt.X;
        result.right = ops.Pt.X;
        result.top = ops.Pt.Y;
        result.bottom = ops.Pt.Y;
        ops = ops.Next;
        while (ops !== opStart) {
          if (ops.Pt.X < result.left)
            result.left = ops.Pt.X;
          if (ops.Pt.X > result.right)
            result.right = ops.Pt.X;
          if (ops.Pt.Y < result.top)
            result.top = ops.Pt.Y;
          if (ops.Pt.Y > result.bottom)
            result.bottom = ops.Pt.Y;
          ops = ops.Next;
        }
        return result;
      };
      ClipperLib3.Clipper.PointInPolygon = function(pt, path) {
        var result = 0, cnt = path.length;
        if (cnt < 3)
          return 0;
        var ip = path[0];
        for (var i = 1; i <= cnt; ++i) {
          var ipNext = i === cnt ? path[0] : path[i];
          if (ipNext.Y === pt.Y) {
            if (ipNext.X === pt.X || ip.Y === pt.Y && ipNext.X > pt.X === ip.X < pt.X)
              return -1;
          }
          if (ip.Y < pt.Y !== ipNext.Y < pt.Y) {
            if (ip.X >= pt.X) {
              if (ipNext.X > pt.X)
                result = 1 - result;
              else {
                var d = (ip.X - pt.X) * (ipNext.Y - pt.Y) - (ipNext.X - pt.X) * (ip.Y - pt.Y);
                if (d === 0)
                  return -1;
                else if (d > 0 === ipNext.Y > ip.Y)
                  result = 1 - result;
              }
            } else {
              if (ipNext.X > pt.X) {
                var d = (ip.X - pt.X) * (ipNext.Y - pt.Y) - (ipNext.X - pt.X) * (ip.Y - pt.Y);
                if (d === 0)
                  return -1;
                else if (d > 0 === ipNext.Y > ip.Y)
                  result = 1 - result;
              }
            }
          }
          ip = ipNext;
        }
        return result;
      };
      ClipperLib3.Clipper.prototype.PointInPolygon = function(pt, op) {
        var result = 0;
        var startOp = op;
        var ptx = pt.X, pty = pt.Y;
        var poly0x = op.Pt.X, poly0y = op.Pt.Y;
        do {
          op = op.Next;
          var poly1x = op.Pt.X, poly1y = op.Pt.Y;
          if (poly1y === pty) {
            if (poly1x === ptx || poly0y === pty && poly1x > ptx === poly0x < ptx)
              return -1;
          }
          if (poly0y < pty !== poly1y < pty) {
            if (poly0x >= ptx) {
              if (poly1x > ptx)
                result = 1 - result;
              else {
                var d = (poly0x - ptx) * (poly1y - pty) - (poly1x - ptx) * (poly0y - pty);
                if (d === 0)
                  return -1;
                if (d > 0 === poly1y > poly0y)
                  result = 1 - result;
              }
            } else {
              if (poly1x > ptx) {
                var d = (poly0x - ptx) * (poly1y - pty) - (poly1x - ptx) * (poly0y - pty);
                if (d === 0)
                  return -1;
                if (d > 0 === poly1y > poly0y)
                  result = 1 - result;
              }
            }
          }
          poly0x = poly1x;
          poly0y = poly1y;
        } while (startOp !== op);
        return result;
      };
      ClipperLib3.Clipper.prototype.Poly2ContainsPoly1 = function(outPt1, outPt2) {
        var op = outPt1;
        do {
          var res = this.PointInPolygon(op.Pt, outPt2);
          if (res >= 0)
            return res > 0;
          op = op.Next;
        } while (op !== outPt1);
        return true;
      };
      ClipperLib3.Clipper.prototype.FixupFirstLefts1 = function(OldOutRec, NewOutRec) {
        var outRec, firstLeft;
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          outRec = this.m_PolyOuts[i];
          firstLeft = ClipperLib3.Clipper.ParseFirstLeft(outRec.FirstLeft);
          if (outRec.Pts !== null && firstLeft === OldOutRec) {
            if (this.Poly2ContainsPoly1(outRec.Pts, NewOutRec.Pts))
              outRec.FirstLeft = NewOutRec;
          }
        }
      };
      ClipperLib3.Clipper.prototype.FixupFirstLefts2 = function(innerOutRec, outerOutRec) {
        var orfl = outerOutRec.FirstLeft;
        var outRec, firstLeft;
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          outRec = this.m_PolyOuts[i];
          if (outRec.Pts === null || outRec === outerOutRec || outRec === innerOutRec)
            continue;
          firstLeft = ClipperLib3.Clipper.ParseFirstLeft(outRec.FirstLeft);
          if (firstLeft !== orfl && firstLeft !== innerOutRec && firstLeft !== outerOutRec)
            continue;
          if (this.Poly2ContainsPoly1(outRec.Pts, innerOutRec.Pts))
            outRec.FirstLeft = innerOutRec;
          else if (this.Poly2ContainsPoly1(outRec.Pts, outerOutRec.Pts))
            outRec.FirstLeft = outerOutRec;
          else if (outRec.FirstLeft === innerOutRec || outRec.FirstLeft === outerOutRec)
            outRec.FirstLeft = orfl;
        }
      };
      ClipperLib3.Clipper.prototype.FixupFirstLefts3 = function(OldOutRec, NewOutRec) {
        var outRec;
        var firstLeft;
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          outRec = this.m_PolyOuts[i];
          firstLeft = ClipperLib3.Clipper.ParseFirstLeft(outRec.FirstLeft);
          if (outRec.Pts !== null && firstLeft === OldOutRec)
            outRec.FirstLeft = NewOutRec;
        }
      };
      ClipperLib3.Clipper.ParseFirstLeft = function(FirstLeft) {
        while (FirstLeft !== null && FirstLeft.Pts === null)
          FirstLeft = FirstLeft.FirstLeft;
        return FirstLeft;
      };
      ClipperLib3.Clipper.prototype.JoinCommonEdges = function() {
        for (var i = 0, ilen = this.m_Joins.length; i < ilen; i++) {
          var join = this.m_Joins[i];
          var outRec1 = this.GetOutRec(join.OutPt1.Idx);
          var outRec2 = this.GetOutRec(join.OutPt2.Idx);
          if (outRec1.Pts === null || outRec2.Pts === null)
            continue;
          if (outRec1.IsOpen || outRec2.IsOpen) {
            continue;
          }
          var holeStateRec;
          if (outRec1 === outRec2)
            holeStateRec = outRec1;
          else if (this.OutRec1RightOfOutRec2(outRec1, outRec2))
            holeStateRec = outRec2;
          else if (this.OutRec1RightOfOutRec2(outRec2, outRec1))
            holeStateRec = outRec1;
          else
            holeStateRec = this.GetLowermostRec(outRec1, outRec2);
          if (!this.JoinPoints(join, outRec1, outRec2)) continue;
          if (outRec1 === outRec2) {
            outRec1.Pts = join.OutPt1;
            outRec1.BottomPt = null;
            outRec2 = this.CreateOutRec();
            outRec2.Pts = join.OutPt2;
            this.UpdateOutPtIdxs(outRec2);
            if (this.Poly2ContainsPoly1(outRec2.Pts, outRec1.Pts)) {
              outRec2.IsHole = !outRec1.IsHole;
              outRec2.FirstLeft = outRec1;
              if (this.m_UsingPolyTree)
                this.FixupFirstLefts2(outRec2, outRec1);
              if ((outRec2.IsHole ^ this.ReverseSolution) == this.Area$1(outRec2) > 0)
                this.ReversePolyPtLinks(outRec2.Pts);
            } else if (this.Poly2ContainsPoly1(outRec1.Pts, outRec2.Pts)) {
              outRec2.IsHole = outRec1.IsHole;
              outRec1.IsHole = !outRec2.IsHole;
              outRec2.FirstLeft = outRec1.FirstLeft;
              outRec1.FirstLeft = outRec2;
              if (this.m_UsingPolyTree)
                this.FixupFirstLefts2(outRec1, outRec2);
              if ((outRec1.IsHole ^ this.ReverseSolution) == this.Area$1(outRec1) > 0)
                this.ReversePolyPtLinks(outRec1.Pts);
            } else {
              outRec2.IsHole = outRec1.IsHole;
              outRec2.FirstLeft = outRec1.FirstLeft;
              if (this.m_UsingPolyTree)
                this.FixupFirstLefts1(outRec1, outRec2);
            }
          } else {
            outRec2.Pts = null;
            outRec2.BottomPt = null;
            outRec2.Idx = outRec1.Idx;
            outRec1.IsHole = holeStateRec.IsHole;
            if (holeStateRec === outRec2)
              outRec1.FirstLeft = outRec2.FirstLeft;
            outRec2.FirstLeft = outRec1;
            if (this.m_UsingPolyTree)
              this.FixupFirstLefts3(outRec2, outRec1);
          }
        }
      };
      ClipperLib3.Clipper.prototype.UpdateOutPtIdxs = function(outrec) {
        var op = outrec.Pts;
        do {
          op.Idx = outrec.Idx;
          op = op.Prev;
        } while (op !== outrec.Pts);
      };
      ClipperLib3.Clipper.prototype.DoSimplePolygons = function() {
        var i = 0;
        while (i < this.m_PolyOuts.length) {
          var outrec = this.m_PolyOuts[i++];
          var op = outrec.Pts;
          if (op === null || outrec.IsOpen)
            continue;
          do {
            var op2 = op.Next;
            while (op2 !== outrec.Pts) {
              if (ClipperLib3.IntPoint.op_Equality(op.Pt, op2.Pt) && op2.Next !== op && op2.Prev !== op) {
                var op3 = op.Prev;
                var op4 = op2.Prev;
                op.Prev = op4;
                op4.Next = op;
                op2.Prev = op3;
                op3.Next = op2;
                outrec.Pts = op;
                var outrec2 = this.CreateOutRec();
                outrec2.Pts = op2;
                this.UpdateOutPtIdxs(outrec2);
                if (this.Poly2ContainsPoly1(outrec2.Pts, outrec.Pts)) {
                  outrec2.IsHole = !outrec.IsHole;
                  outrec2.FirstLeft = outrec;
                  if (this.m_UsingPolyTree) this.FixupFirstLefts2(outrec2, outrec);
                } else if (this.Poly2ContainsPoly1(outrec.Pts, outrec2.Pts)) {
                  outrec2.IsHole = outrec.IsHole;
                  outrec.IsHole = !outrec2.IsHole;
                  outrec2.FirstLeft = outrec.FirstLeft;
                  outrec.FirstLeft = outrec2;
                  if (this.m_UsingPolyTree) this.FixupFirstLefts2(outrec, outrec2);
                } else {
                  outrec2.IsHole = outrec.IsHole;
                  outrec2.FirstLeft = outrec.FirstLeft;
                  if (this.m_UsingPolyTree) this.FixupFirstLefts1(outrec, outrec2);
                }
                op2 = op;
              }
              op2 = op2.Next;
            }
            op = op.Next;
          } while (op !== outrec.Pts);
        }
      };
      ClipperLib3.Clipper.Area = function(poly) {
        if (!Array.isArray(poly))
          return 0;
        var cnt = poly.length;
        if (cnt < 3)
          return 0;
        var a = 0;
        for (var i = 0, j = cnt - 1; i < cnt; ++i) {
          a += (poly[j].X + poly[i].X) * (poly[j].Y - poly[i].Y);
          j = i;
        }
        return -a * 0.5;
      };
      ClipperLib3.Clipper.prototype.Area = function(op) {
        var opFirst = op;
        if (op === null) return 0;
        var a = 0;
        do {
          a = a + (op.Prev.Pt.X + op.Pt.X) * (op.Prev.Pt.Y - op.Pt.Y);
          op = op.Next;
        } while (op !== opFirst);
        return a * 0.5;
      };
      ClipperLib3.Clipper.prototype.Area$1 = function(outRec) {
        return this.Area(outRec.Pts);
      };
      ClipperLib3.Clipper.SimplifyPolygon = function(poly, fillType) {
        var result = new Array();
        var c = new ClipperLib3.Clipper(0);
        c.StrictlySimple = true;
        c.AddPath(poly, ClipperLib3.PolyType.ptSubject, true);
        c.Execute(ClipperLib3.ClipType.ctUnion, result, fillType, fillType);
        return result;
      };
      ClipperLib3.Clipper.SimplifyPolygons = function(polys, fillType) {
        if (typeof fillType === "undefined") fillType = ClipperLib3.PolyFillType.pftEvenOdd;
        var result = new Array();
        var c = new ClipperLib3.Clipper(0);
        c.StrictlySimple = true;
        c.AddPaths(polys, ClipperLib3.PolyType.ptSubject, true);
        c.Execute(ClipperLib3.ClipType.ctUnion, result, fillType, fillType);
        return result;
      };
      ClipperLib3.Clipper.DistanceSqrd = function(pt1, pt2) {
        var dx = pt1.X - pt2.X;
        var dy = pt1.Y - pt2.Y;
        return dx * dx + dy * dy;
      };
      ClipperLib3.Clipper.DistanceFromLineSqrd = function(pt, ln1, ln2) {
        var A = ln1.Y - ln2.Y;
        var B = ln2.X - ln1.X;
        var C2 = A * ln1.X + B * ln1.Y;
        C2 = A * pt.X + B * pt.Y - C2;
        return C2 * C2 / (A * A + B * B);
      };
      ClipperLib3.Clipper.SlopesNearCollinear = function(pt1, pt2, pt3, distSqrd) {
        if (Math.abs(pt1.X - pt2.X) > Math.abs(pt1.Y - pt2.Y)) {
          if (pt1.X > pt2.X === pt1.X < pt3.X)
            return ClipperLib3.Clipper.DistanceFromLineSqrd(pt1, pt2, pt3) < distSqrd;
          else if (pt2.X > pt1.X === pt2.X < pt3.X)
            return ClipperLib3.Clipper.DistanceFromLineSqrd(pt2, pt1, pt3) < distSqrd;
          else
            return ClipperLib3.Clipper.DistanceFromLineSqrd(pt3, pt1, pt2) < distSqrd;
        } else {
          if (pt1.Y > pt2.Y === pt1.Y < pt3.Y)
            return ClipperLib3.Clipper.DistanceFromLineSqrd(pt1, pt2, pt3) < distSqrd;
          else if (pt2.Y > pt1.Y === pt2.Y < pt3.Y)
            return ClipperLib3.Clipper.DistanceFromLineSqrd(pt2, pt1, pt3) < distSqrd;
          else
            return ClipperLib3.Clipper.DistanceFromLineSqrd(pt3, pt1, pt2) < distSqrd;
        }
      };
      ClipperLib3.Clipper.PointsAreClose = function(pt1, pt2, distSqrd) {
        var dx = pt1.X - pt2.X;
        var dy = pt1.Y - pt2.Y;
        return dx * dx + dy * dy <= distSqrd;
      };
      ClipperLib3.Clipper.ExcludeOp = function(op) {
        var result = op.Prev;
        result.Next = op.Next;
        op.Next.Prev = result;
        result.Idx = 0;
        return result;
      };
      ClipperLib3.Clipper.CleanPolygon = function(path, distance) {
        if (typeof distance === "undefined") distance = 1.415;
        var cnt = path.length;
        if (cnt === 0)
          return new Array();
        var outPts = new Array(cnt);
        for (var i = 0; i < cnt; ++i)
          outPts[i] = new ClipperLib3.OutPt();
        for (var i = 0; i < cnt; ++i) {
          outPts[i].Pt = path[i];
          outPts[i].Next = outPts[(i + 1) % cnt];
          outPts[i].Next.Prev = outPts[i];
          outPts[i].Idx = 0;
        }
        var distSqrd = distance * distance;
        var op = outPts[0];
        while (op.Idx === 0 && op.Next !== op.Prev) {
          if (ClipperLib3.Clipper.PointsAreClose(op.Pt, op.Prev.Pt, distSqrd)) {
            op = ClipperLib3.Clipper.ExcludeOp(op);
            cnt--;
          } else if (ClipperLib3.Clipper.PointsAreClose(op.Prev.Pt, op.Next.Pt, distSqrd)) {
            ClipperLib3.Clipper.ExcludeOp(op.Next);
            op = ClipperLib3.Clipper.ExcludeOp(op);
            cnt -= 2;
          } else if (ClipperLib3.Clipper.SlopesNearCollinear(op.Prev.Pt, op.Pt, op.Next.Pt, distSqrd)) {
            op = ClipperLib3.Clipper.ExcludeOp(op);
            cnt--;
          } else {
            op.Idx = 1;
            op = op.Next;
          }
        }
        if (cnt < 3)
          cnt = 0;
        var result = new Array(cnt);
        for (var i = 0; i < cnt; ++i) {
          result[i] = new ClipperLib3.IntPoint1(op.Pt);
          op = op.Next;
        }
        outPts = null;
        return result;
      };
      ClipperLib3.Clipper.CleanPolygons = function(polys, distance) {
        var result = new Array(polys.length);
        for (var i = 0, ilen = polys.length; i < ilen; i++)
          result[i] = ClipperLib3.Clipper.CleanPolygon(polys[i], distance);
        return result;
      };
      ClipperLib3.Clipper.Minkowski = function(pattern, path, IsSum, IsClosed) {
        var delta = IsClosed ? 1 : 0;
        var polyCnt = pattern.length;
        var pathCnt = path.length;
        var result = new Array();
        if (IsSum)
          for (var i = 0; i < pathCnt; i++) {
            var p = new Array(polyCnt);
            for (var j = 0, jlen = pattern.length, ip = pattern[j]; j < jlen; j++, ip = pattern[j])
              p[j] = new ClipperLib3.IntPoint2(path[i].X + ip.X, path[i].Y + ip.Y);
            result.push(p);
          }
        else
          for (var i = 0; i < pathCnt; i++) {
            var p = new Array(polyCnt);
            for (var j = 0, jlen = pattern.length, ip = pattern[j]; j < jlen; j++, ip = pattern[j])
              p[j] = new ClipperLib3.IntPoint2(path[i].X - ip.X, path[i].Y - ip.Y);
            result.push(p);
          }
        var quads = new Array();
        for (var i = 0; i < pathCnt - 1 + delta; i++)
          for (var j = 0; j < polyCnt; j++) {
            var quad = new Array();
            quad.push(result[i % pathCnt][j % polyCnt]);
            quad.push(result[(i + 1) % pathCnt][j % polyCnt]);
            quad.push(result[(i + 1) % pathCnt][(j + 1) % polyCnt]);
            quad.push(result[i % pathCnt][(j + 1) % polyCnt]);
            if (!ClipperLib3.Clipper.Orientation(quad))
              quad.reverse();
            quads.push(quad);
          }
        return quads;
      };
      ClipperLib3.Clipper.MinkowskiSum = function(pattern, path_or_paths, pathIsClosed) {
        if (!(path_or_paths[0] instanceof Array)) {
          var path = path_or_paths;
          var paths = ClipperLib3.Clipper.Minkowski(pattern, path, true, pathIsClosed);
          var c = new ClipperLib3.Clipper();
          c.AddPaths(paths, ClipperLib3.PolyType.ptSubject, true);
          c.Execute(ClipperLib3.ClipType.ctUnion, paths, ClipperLib3.PolyFillType.pftNonZero, ClipperLib3.PolyFillType.pftNonZero);
          return paths;
        } else {
          var paths = path_or_paths;
          var solution = new ClipperLib3.Paths();
          var c = new ClipperLib3.Clipper();
          for (var i = 0; i < paths.length; ++i) {
            var tmp = ClipperLib3.Clipper.Minkowski(pattern, paths[i], true, pathIsClosed);
            c.AddPaths(tmp, ClipperLib3.PolyType.ptSubject, true);
            if (pathIsClosed) {
              var path = ClipperLib3.Clipper.TranslatePath(paths[i], pattern[0]);
              c.AddPath(path, ClipperLib3.PolyType.ptClip, true);
            }
          }
          c.Execute(
            ClipperLib3.ClipType.ctUnion,
            solution,
            ClipperLib3.PolyFillType.pftNonZero,
            ClipperLib3.PolyFillType.pftNonZero
          );
          return solution;
        }
      };
      ClipperLib3.Clipper.TranslatePath = function(path, delta) {
        var outPath = new ClipperLib3.Path();
        for (var i = 0; i < path.length; i++)
          outPath.push(new ClipperLib3.IntPoint2(path[i].X + delta.X, path[i].Y + delta.Y));
        return outPath;
      };
      ClipperLib3.Clipper.MinkowskiDiff = function(poly1, poly2) {
        var paths = ClipperLib3.Clipper.Minkowski(poly1, poly2, false, true);
        var c = new ClipperLib3.Clipper();
        c.AddPaths(paths, ClipperLib3.PolyType.ptSubject, true);
        c.Execute(ClipperLib3.ClipType.ctUnion, paths, ClipperLib3.PolyFillType.pftNonZero, ClipperLib3.PolyFillType.pftNonZero);
        return paths;
      };
      ClipperLib3.Clipper.PolyTreeToPaths = function(polytree) {
        var result = new Array();
        ClipperLib3.Clipper.AddPolyNodeToPaths(polytree, ClipperLib3.Clipper.NodeType.ntAny, result);
        return result;
      };
      ClipperLib3.Clipper.AddPolyNodeToPaths = function(polynode, nt, paths) {
        var match = true;
        switch (nt) {
          case ClipperLib3.Clipper.NodeType.ntOpen:
            return;
          case ClipperLib3.Clipper.NodeType.ntClosed:
            match = !polynode.IsOpen;
            break;
          default:
            break;
        }
        if (polynode.m_polygon.length > 0 && match)
          paths.push(polynode.m_polygon);
        for (var $i3 = 0, $t3 = polynode.Childs(), $l3 = $t3.length, pn = $t3[$i3]; $i3 < $l3; $i3++, pn = $t3[$i3])
          ClipperLib3.Clipper.AddPolyNodeToPaths(pn, nt, paths);
      };
      ClipperLib3.Clipper.OpenPathsFromPolyTree = function(polytree) {
        var result = new ClipperLib3.Paths();
        for (var i = 0, ilen = polytree.ChildCount(); i < ilen; i++)
          if (polytree.Childs()[i].IsOpen)
            result.push(polytree.Childs()[i].m_polygon);
        return result;
      };
      ClipperLib3.Clipper.ClosedPathsFromPolyTree = function(polytree) {
        var result = new ClipperLib3.Paths();
        ClipperLib3.Clipper.AddPolyNodeToPaths(polytree, ClipperLib3.Clipper.NodeType.ntClosed, result);
        return result;
      };
      Inherit(ClipperLib3.Clipper, ClipperLib3.ClipperBase);
      ClipperLib3.Clipper.NodeType = {
        ntAny: 0,
        ntOpen: 1,
        ntClosed: 2
      };
      ClipperLib3.ClipperOffset = function(miterLimit, arcTolerance) {
        if (typeof miterLimit === "undefined") miterLimit = 2;
        if (typeof arcTolerance === "undefined") arcTolerance = ClipperLib3.ClipperOffset.def_arc_tolerance;
        this.m_destPolys = new ClipperLib3.Paths();
        this.m_srcPoly = new ClipperLib3.Path();
        this.m_destPoly = new ClipperLib3.Path();
        this.m_normals = new Array();
        this.m_delta = 0;
        this.m_sinA = 0;
        this.m_sin = 0;
        this.m_cos = 0;
        this.m_miterLim = 0;
        this.m_StepsPerRad = 0;
        this.m_lowest = new ClipperLib3.IntPoint0();
        this.m_polyNodes = new ClipperLib3.PolyNode();
        this.MiterLimit = miterLimit;
        this.ArcTolerance = arcTolerance;
        this.m_lowest.X = -1;
      };
      ClipperLib3.ClipperOffset.two_pi = 6.28318530717959;
      ClipperLib3.ClipperOffset.def_arc_tolerance = 0.25;
      ClipperLib3.ClipperOffset.prototype.Clear = function() {
        ClipperLib3.Clear(this.m_polyNodes.Childs());
        this.m_lowest.X = -1;
      };
      ClipperLib3.ClipperOffset.Round = ClipperLib3.Clipper.Round;
      ClipperLib3.ClipperOffset.prototype.AddPath = function(path, joinType, endType) {
        var highI = path.length - 1;
        if (highI < 0)
          return;
        var newNode = new ClipperLib3.PolyNode();
        newNode.m_jointype = joinType;
        newNode.m_endtype = endType;
        if (endType === ClipperLib3.EndType.etClosedLine || endType === ClipperLib3.EndType.etClosedPolygon)
          while (highI > 0 && ClipperLib3.IntPoint.op_Equality(path[0], path[highI]))
            highI--;
        newNode.m_polygon.push(path[0]);
        var j = 0, k = 0;
        for (var i = 1; i <= highI; i++)
          if (ClipperLib3.IntPoint.op_Inequality(newNode.m_polygon[j], path[i])) {
            j++;
            newNode.m_polygon.push(path[i]);
            if (path[i].Y > newNode.m_polygon[k].Y || path[i].Y === newNode.m_polygon[k].Y && path[i].X < newNode.m_polygon[k].X)
              k = j;
          }
        if (endType === ClipperLib3.EndType.etClosedPolygon && j < 2) return;
        this.m_polyNodes.AddChild(newNode);
        if (endType !== ClipperLib3.EndType.etClosedPolygon)
          return;
        if (this.m_lowest.X < 0)
          this.m_lowest = new ClipperLib3.IntPoint2(this.m_polyNodes.ChildCount() - 1, k);
        else {
          var ip = this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];
          if (newNode.m_polygon[k].Y > ip.Y || newNode.m_polygon[k].Y === ip.Y && newNode.m_polygon[k].X < ip.X)
            this.m_lowest = new ClipperLib3.IntPoint2(this.m_polyNodes.ChildCount() - 1, k);
        }
      };
      ClipperLib3.ClipperOffset.prototype.AddPaths = function(paths, joinType, endType) {
        for (var i = 0, ilen = paths.length; i < ilen; i++)
          this.AddPath(paths[i], joinType, endType);
      };
      ClipperLib3.ClipperOffset.prototype.FixOrientations = function() {
        if (this.m_lowest.X >= 0 && !ClipperLib3.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon)) {
          for (var i = 0; i < this.m_polyNodes.ChildCount(); i++) {
            var node = this.m_polyNodes.Childs()[i];
            if (node.m_endtype === ClipperLib3.EndType.etClosedPolygon || node.m_endtype === ClipperLib3.EndType.etClosedLine && ClipperLib3.Clipper.Orientation(node.m_polygon))
              node.m_polygon.reverse();
          }
        } else {
          for (var i = 0; i < this.m_polyNodes.ChildCount(); i++) {
            var node = this.m_polyNodes.Childs()[i];
            if (node.m_endtype === ClipperLib3.EndType.etClosedLine && !ClipperLib3.Clipper.Orientation(node.m_polygon))
              node.m_polygon.reverse();
          }
        }
      };
      ClipperLib3.ClipperOffset.GetUnitNormal = function(pt1, pt2) {
        var dx = pt2.X - pt1.X;
        var dy = pt2.Y - pt1.Y;
        if (dx === 0 && dy === 0)
          return new ClipperLib3.DoublePoint2(0, 0);
        var f = 1 / Math.sqrt(dx * dx + dy * dy);
        dx *= f;
        dy *= f;
        return new ClipperLib3.DoublePoint2(dy, -dx);
      };
      ClipperLib3.ClipperOffset.prototype.DoOffset = function(delta) {
        this.m_destPolys = new Array();
        this.m_delta = delta;
        if (ClipperLib3.ClipperBase.near_zero(delta)) {
          for (var i = 0; i < this.m_polyNodes.ChildCount(); i++) {
            var node = this.m_polyNodes.Childs()[i];
            if (node.m_endtype === ClipperLib3.EndType.etClosedPolygon)
              this.m_destPolys.push(node.m_polygon);
          }
          return;
        }
        if (this.MiterLimit > 2)
          this.m_miterLim = 2 / (this.MiterLimit * this.MiterLimit);
        else
          this.m_miterLim = 0.5;
        var y;
        if (this.ArcTolerance <= 0)
          y = ClipperLib3.ClipperOffset.def_arc_tolerance;
        else if (this.ArcTolerance > Math.abs(delta) * ClipperLib3.ClipperOffset.def_arc_tolerance)
          y = Math.abs(delta) * ClipperLib3.ClipperOffset.def_arc_tolerance;
        else
          y = this.ArcTolerance;
        var steps = 3.14159265358979 / Math.acos(1 - y / Math.abs(delta));
        this.m_sin = Math.sin(ClipperLib3.ClipperOffset.two_pi / steps);
        this.m_cos = Math.cos(ClipperLib3.ClipperOffset.two_pi / steps);
        this.m_StepsPerRad = steps / ClipperLib3.ClipperOffset.two_pi;
        if (delta < 0)
          this.m_sin = -this.m_sin;
        for (var i = 0; i < this.m_polyNodes.ChildCount(); i++) {
          var node = this.m_polyNodes.Childs()[i];
          this.m_srcPoly = node.m_polygon;
          var len = this.m_srcPoly.length;
          if (len === 0 || delta <= 0 && (len < 3 || node.m_endtype !== ClipperLib3.EndType.etClosedPolygon))
            continue;
          this.m_destPoly = new Array();
          if (len === 1) {
            if (node.m_jointype === ClipperLib3.JoinType.jtRound) {
              var X = 1, Y = 0;
              for (var j = 1; j <= steps; j++) {
                this.m_destPoly.push(new ClipperLib3.IntPoint2(ClipperLib3.ClipperOffset.Round(this.m_srcPoly[0].X + X * delta), ClipperLib3.ClipperOffset.Round(this.m_srcPoly[0].Y + Y * delta)));
                var X2 = X;
                X = X * this.m_cos - this.m_sin * Y;
                Y = X2 * this.m_sin + Y * this.m_cos;
              }
            } else {
              var X = -1, Y = -1;
              for (var j = 0; j < 4; ++j) {
                this.m_destPoly.push(new ClipperLib3.IntPoint2(ClipperLib3.ClipperOffset.Round(this.m_srcPoly[0].X + X * delta), ClipperLib3.ClipperOffset.Round(this.m_srcPoly[0].Y + Y * delta)));
                if (X < 0)
                  X = 1;
                else if (Y < 0)
                  Y = 1;
                else
                  X = -1;
              }
            }
            this.m_destPolys.push(this.m_destPoly);
            continue;
          }
          this.m_normals.length = 0;
          for (var j = 0; j < len - 1; j++)
            this.m_normals.push(ClipperLib3.ClipperOffset.GetUnitNormal(this.m_srcPoly[j], this.m_srcPoly[j + 1]));
          if (node.m_endtype === ClipperLib3.EndType.etClosedLine || node.m_endtype === ClipperLib3.EndType.etClosedPolygon)
            this.m_normals.push(ClipperLib3.ClipperOffset.GetUnitNormal(this.m_srcPoly[len - 1], this.m_srcPoly[0]));
          else
            this.m_normals.push(new ClipperLib3.DoublePoint1(this.m_normals[len - 2]));
          if (node.m_endtype === ClipperLib3.EndType.etClosedPolygon) {
            var k = len - 1;
            for (var j = 0; j < len; j++)
              k = this.OffsetPoint(j, k, node.m_jointype);
            this.m_destPolys.push(this.m_destPoly);
          } else if (node.m_endtype === ClipperLib3.EndType.etClosedLine) {
            var k = len - 1;
            for (var j = 0; j < len; j++)
              k = this.OffsetPoint(j, k, node.m_jointype);
            this.m_destPolys.push(this.m_destPoly);
            this.m_destPoly = new Array();
            var n = this.m_normals[len - 1];
            for (var j = len - 1; j > 0; j--)
              this.m_normals[j] = new ClipperLib3.DoublePoint2(-this.m_normals[j - 1].X, -this.m_normals[j - 1].Y);
            this.m_normals[0] = new ClipperLib3.DoublePoint2(-n.X, -n.Y);
            k = 0;
            for (var j = len - 1; j >= 0; j--)
              k = this.OffsetPoint(j, k, node.m_jointype);
            this.m_destPolys.push(this.m_destPoly);
          } else {
            var k = 0;
            for (var j = 1; j < len - 1; ++j)
              k = this.OffsetPoint(j, k, node.m_jointype);
            var pt1;
            if (node.m_endtype === ClipperLib3.EndType.etOpenButt) {
              var j = len - 1;
              pt1 = new ClipperLib3.IntPoint2(ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X + this.m_normals[j].X * delta), ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y + this.m_normals[j].Y * delta));
              this.m_destPoly.push(pt1);
              pt1 = new ClipperLib3.IntPoint2(ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X - this.m_normals[j].X * delta), ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y - this.m_normals[j].Y * delta));
              this.m_destPoly.push(pt1);
            } else {
              var j = len - 1;
              k = len - 2;
              this.m_sinA = 0;
              this.m_normals[j] = new ClipperLib3.DoublePoint2(-this.m_normals[j].X, -this.m_normals[j].Y);
              if (node.m_endtype === ClipperLib3.EndType.etOpenSquare)
                this.DoSquare(j, k);
              else
                this.DoRound(j, k);
            }
            for (var j = len - 1; j > 0; j--)
              this.m_normals[j] = new ClipperLib3.DoublePoint2(-this.m_normals[j - 1].X, -this.m_normals[j - 1].Y);
            this.m_normals[0] = new ClipperLib3.DoublePoint2(-this.m_normals[1].X, -this.m_normals[1].Y);
            k = len - 1;
            for (var j = k - 1; j > 0; --j)
              k = this.OffsetPoint(j, k, node.m_jointype);
            if (node.m_endtype === ClipperLib3.EndType.etOpenButt) {
              pt1 = new ClipperLib3.IntPoint2(ClipperLib3.ClipperOffset.Round(this.m_srcPoly[0].X - this.m_normals[0].X * delta), ClipperLib3.ClipperOffset.Round(this.m_srcPoly[0].Y - this.m_normals[0].Y * delta));
              this.m_destPoly.push(pt1);
              pt1 = new ClipperLib3.IntPoint2(ClipperLib3.ClipperOffset.Round(this.m_srcPoly[0].X + this.m_normals[0].X * delta), ClipperLib3.ClipperOffset.Round(this.m_srcPoly[0].Y + this.m_normals[0].Y * delta));
              this.m_destPoly.push(pt1);
            } else {
              k = 1;
              this.m_sinA = 0;
              if (node.m_endtype === ClipperLib3.EndType.etOpenSquare)
                this.DoSquare(0, 1);
              else
                this.DoRound(0, 1);
            }
            this.m_destPolys.push(this.m_destPoly);
          }
        }
      };
      ClipperLib3.ClipperOffset.prototype.Execute = function() {
        var a = arguments, ispolytree = a[0] instanceof ClipperLib3.PolyTree;
        if (!ispolytree) {
          var solution = a[0], delta = a[1];
          ClipperLib3.Clear(solution);
          this.FixOrientations();
          this.DoOffset(delta);
          var clpr = new ClipperLib3.Clipper(0);
          clpr.AddPaths(this.m_destPolys, ClipperLib3.PolyType.ptSubject, true);
          if (delta > 0) {
            clpr.Execute(ClipperLib3.ClipType.ctUnion, solution, ClipperLib3.PolyFillType.pftPositive, ClipperLib3.PolyFillType.pftPositive);
          } else {
            var r = ClipperLib3.Clipper.GetBounds(this.m_destPolys);
            var outer = new ClipperLib3.Path();
            outer.push(new ClipperLib3.IntPoint2(r.left - 10, r.bottom + 10));
            outer.push(new ClipperLib3.IntPoint2(r.right + 10, r.bottom + 10));
            outer.push(new ClipperLib3.IntPoint2(r.right + 10, r.top - 10));
            outer.push(new ClipperLib3.IntPoint2(r.left - 10, r.top - 10));
            clpr.AddPath(outer, ClipperLib3.PolyType.ptSubject, true);
            clpr.ReverseSolution = true;
            clpr.Execute(ClipperLib3.ClipType.ctUnion, solution, ClipperLib3.PolyFillType.pftNegative, ClipperLib3.PolyFillType.pftNegative);
            if (solution.length > 0)
              solution.splice(0, 1);
          }
        } else {
          var solution = a[0], delta = a[1];
          solution.Clear();
          this.FixOrientations();
          this.DoOffset(delta);
          var clpr = new ClipperLib3.Clipper(0);
          clpr.AddPaths(this.m_destPolys, ClipperLib3.PolyType.ptSubject, true);
          if (delta > 0) {
            clpr.Execute(ClipperLib3.ClipType.ctUnion, solution, ClipperLib3.PolyFillType.pftPositive, ClipperLib3.PolyFillType.pftPositive);
          } else {
            var r = ClipperLib3.Clipper.GetBounds(this.m_destPolys);
            var outer = new ClipperLib3.Path();
            outer.push(new ClipperLib3.IntPoint2(r.left - 10, r.bottom + 10));
            outer.push(new ClipperLib3.IntPoint2(r.right + 10, r.bottom + 10));
            outer.push(new ClipperLib3.IntPoint2(r.right + 10, r.top - 10));
            outer.push(new ClipperLib3.IntPoint2(r.left - 10, r.top - 10));
            clpr.AddPath(outer, ClipperLib3.PolyType.ptSubject, true);
            clpr.ReverseSolution = true;
            clpr.Execute(ClipperLib3.ClipType.ctUnion, solution, ClipperLib3.PolyFillType.pftNegative, ClipperLib3.PolyFillType.pftNegative);
            if (solution.ChildCount() === 1 && solution.Childs()[0].ChildCount() > 0) {
              var outerNode = solution.Childs()[0];
              solution.Childs()[0] = outerNode.Childs()[0];
              solution.Childs()[0].m_Parent = solution;
              for (var i = 1; i < outerNode.ChildCount(); i++)
                solution.AddChild(outerNode.Childs()[i]);
            } else
              solution.Clear();
          }
        }
      };
      ClipperLib3.ClipperOffset.prototype.OffsetPoint = function(j, k, jointype) {
        this.m_sinA = this.m_normals[k].X * this.m_normals[j].Y - this.m_normals[j].X * this.m_normals[k].Y;
        if (Math.abs(this.m_sinA * this.m_delta) < 1) {
          var cosA = this.m_normals[k].X * this.m_normals[j].X + this.m_normals[j].Y * this.m_normals[k].Y;
          if (cosA > 0) {
            this.m_destPoly.push(new ClipperLib3.IntPoint2(
              ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X + this.m_normals[k].X * this.m_delta),
              ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y + this.m_normals[k].Y * this.m_delta)
            ));
            return k;
          }
        } else if (this.m_sinA > 1)
          this.m_sinA = 1;
        else if (this.m_sinA < -1)
          this.m_sinA = -1;
        if (this.m_sinA * this.m_delta < 0) {
          this.m_destPoly.push(new ClipperLib3.IntPoint2(
            ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X + this.m_normals[k].X * this.m_delta),
            ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y + this.m_normals[k].Y * this.m_delta)
          ));
          this.m_destPoly.push(new ClipperLib3.IntPoint1(this.m_srcPoly[j]));
          this.m_destPoly.push(new ClipperLib3.IntPoint2(
            ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X + this.m_normals[j].X * this.m_delta),
            ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y + this.m_normals[j].Y * this.m_delta)
          ));
        } else
          switch (jointype) {
            case ClipperLib3.JoinType.jtMiter: {
              var r = 1 + (this.m_normals[j].X * this.m_normals[k].X + this.m_normals[j].Y * this.m_normals[k].Y);
              if (r >= this.m_miterLim)
                this.DoMiter(j, k, r);
              else
                this.DoSquare(j, k);
              break;
            }
            case ClipperLib3.JoinType.jtSquare:
              this.DoSquare(j, k);
              break;
            case ClipperLib3.JoinType.jtRound:
              this.DoRound(j, k);
              break;
          }
        k = j;
        return k;
      };
      ClipperLib3.ClipperOffset.prototype.DoSquare = function(j, k) {
        var dx = Math.tan(Math.atan2(
          this.m_sinA,
          this.m_normals[k].X * this.m_normals[j].X + this.m_normals[k].Y * this.m_normals[j].Y
        ) / 4);
        this.m_destPoly.push(new ClipperLib3.IntPoint2(
          ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X + this.m_delta * (this.m_normals[k].X - this.m_normals[k].Y * dx)),
          ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y + this.m_delta * (this.m_normals[k].Y + this.m_normals[k].X * dx))
        ));
        this.m_destPoly.push(new ClipperLib3.IntPoint2(
          ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X + this.m_delta * (this.m_normals[j].X + this.m_normals[j].Y * dx)),
          ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y + this.m_delta * (this.m_normals[j].Y - this.m_normals[j].X * dx))
        ));
      };
      ClipperLib3.ClipperOffset.prototype.DoMiter = function(j, k, r) {
        var q = this.m_delta / r;
        this.m_destPoly.push(new ClipperLib3.IntPoint2(
          ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X + (this.m_normals[k].X + this.m_normals[j].X) * q),
          ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y + (this.m_normals[k].Y + this.m_normals[j].Y) * q)
        ));
      };
      ClipperLib3.ClipperOffset.prototype.DoRound = function(j, k) {
        var a = Math.atan2(
          this.m_sinA,
          this.m_normals[k].X * this.m_normals[j].X + this.m_normals[k].Y * this.m_normals[j].Y
        );
        var steps = Math.max(ClipperLib3.Cast_Int32(ClipperLib3.ClipperOffset.Round(this.m_StepsPerRad * Math.abs(a))), 1);
        var X = this.m_normals[k].X, Y = this.m_normals[k].Y, X2;
        for (var i = 0; i < steps; ++i) {
          this.m_destPoly.push(new ClipperLib3.IntPoint2(
            ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X + X * this.m_delta),
            ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y + Y * this.m_delta)
          ));
          X2 = X;
          X = X * this.m_cos - this.m_sin * Y;
          Y = X2 * this.m_sin + Y * this.m_cos;
        }
        this.m_destPoly.push(new ClipperLib3.IntPoint2(
          ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].X + this.m_normals[j].X * this.m_delta),
          ClipperLib3.ClipperOffset.Round(this.m_srcPoly[j].Y + this.m_normals[j].Y * this.m_delta)
        ));
      };
      ClipperLib3.Error = function(message) {
        try {
          throw new Error(message);
        } catch (err) {
          alert(err.message);
        }
      };
      ClipperLib3.JS = {};
      ClipperLib3.JS.AreaOfPolygon = function(poly, scale) {
        if (!scale) scale = 1;
        return ClipperLib3.Clipper.Area(poly) / (scale * scale);
      };
      ClipperLib3.JS.AreaOfPolygons = function(poly, scale) {
        if (!scale) scale = 1;
        var area = 0;
        for (var i = 0; i < poly.length; i++) {
          area += ClipperLib3.Clipper.Area(poly[i]);
        }
        return area / (scale * scale);
      };
      ClipperLib3.JS.BoundsOfPath = function(path, scale) {
        return ClipperLib3.JS.BoundsOfPaths([path], scale);
      };
      ClipperLib3.JS.BoundsOfPaths = function(paths, scale) {
        if (!scale) scale = 1;
        var bounds = ClipperLib3.Clipper.GetBounds(paths);
        bounds.left /= scale;
        bounds.bottom /= scale;
        bounds.right /= scale;
        bounds.top /= scale;
        return bounds;
      };
      ClipperLib3.JS.Clean = function(polygon, delta) {
        if (!(polygon instanceof Array)) return [];
        var isPolygons = polygon[0] instanceof Array;
        var polygon = ClipperLib3.JS.Clone(polygon);
        if (typeof delta !== "number" || delta === null) {
          ClipperLib3.Error("Delta is not a number in Clean().");
          return polygon;
        }
        if (polygon.length === 0 || polygon.length === 1 && polygon[0].length === 0 || delta < 0) return polygon;
        if (!isPolygons) polygon = [polygon];
        var k_length = polygon.length;
        var len, poly, result, d, p, j, i;
        var results = [];
        for (var k = 0; k < k_length; k++) {
          poly = polygon[k];
          len = poly.length;
          if (len === 0) continue;
          else if (len < 3) {
            result = poly;
            results.push(result);
            continue;
          }
          result = poly;
          d = delta * delta;
          p = poly[0];
          j = 1;
          for (i = 1; i < len; i++) {
            if ((poly[i].X - p.X) * (poly[i].X - p.X) + (poly[i].Y - p.Y) * (poly[i].Y - p.Y) <= d)
              continue;
            result[j] = poly[i];
            p = poly[i];
            j++;
          }
          p = poly[j - 1];
          if ((poly[0].X - p.X) * (poly[0].X - p.X) + (poly[0].Y - p.Y) * (poly[0].Y - p.Y) <= d)
            j--;
          if (j < len)
            result.splice(j, len - j);
          if (result.length) results.push(result);
        }
        if (!isPolygons && results.length) results = results[0];
        else if (!isPolygons && results.length === 0) results = [];
        else if (isPolygons && results.length === 0) results = [
          []
        ];
        return results;
      };
      ClipperLib3.JS.Clone = function(polygon) {
        if (!(polygon instanceof Array)) return [];
        if (polygon.length === 0) return [];
        else if (polygon.length === 1 && polygon[0].length === 0) return [
          []
        ];
        var isPolygons = polygon[0] instanceof Array;
        if (!isPolygons) polygon = [polygon];
        var len = polygon.length, plen, i, j, result;
        var results = new Array(len);
        for (i = 0; i < len; i++) {
          plen = polygon[i].length;
          result = new Array(plen);
          for (j = 0; j < plen; j++) {
            result[j] = {
              X: polygon[i][j].X,
              Y: polygon[i][j].Y
            };
          }
          results[i] = result;
        }
        if (!isPolygons) results = results[0];
        return results;
      };
      ClipperLib3.JS.Lighten = function(polygon, tolerance) {
        if (!(polygon instanceof Array)) return [];
        if (typeof tolerance !== "number" || tolerance === null) {
          ClipperLib3.Error("Tolerance is not a number in Lighten().");
          return ClipperLib3.JS.Clone(polygon);
        }
        if (polygon.length === 0 || polygon.length === 1 && polygon[0].length === 0 || tolerance < 0) {
          return ClipperLib3.JS.Clone(polygon);
        }
        var isPolygons = polygon[0] instanceof Array;
        if (!isPolygons) polygon = [polygon];
        var i, j, poly, k, poly2, plen, A, B, P2, d, rem, addlast;
        var bxax, byay, l, ax, ay;
        var len = polygon.length;
        var toleranceSq = tolerance * tolerance;
        var results = [];
        for (i = 0; i < len; i++) {
          poly = polygon[i];
          plen = poly.length;
          if (plen === 0) continue;
          for (k = 0; k < 1e6; k++) {
            poly2 = [];
            plen = poly.length;
            if (poly[plen - 1].X !== poly[0].X || poly[plen - 1].Y !== poly[0].Y) {
              addlast = 1;
              poly.push(
                {
                  X: poly[0].X,
                  Y: poly[0].Y
                }
              );
              plen = poly.length;
            } else addlast = 0;
            rem = [];
            for (j = 0; j < plen - 2; j++) {
              A = poly[j];
              P2 = poly[j + 1];
              B = poly[j + 2];
              ax = A.X;
              ay = A.Y;
              bxax = B.X - ax;
              byay = B.Y - ay;
              if (bxax !== 0 || byay !== 0) {
                l = ((P2.X - ax) * bxax + (P2.Y - ay) * byay) / (bxax * bxax + byay * byay);
                if (l > 1) {
                  ax = B.X;
                  ay = B.Y;
                } else if (l > 0) {
                  ax += bxax * l;
                  ay += byay * l;
                }
              }
              bxax = P2.X - ax;
              byay = P2.Y - ay;
              d = bxax * bxax + byay * byay;
              if (d <= toleranceSq) {
                rem[j + 1] = 1;
                j++;
              }
            }
            poly2.push(
              {
                X: poly[0].X,
                Y: poly[0].Y
              }
            );
            for (j = 1; j < plen - 1; j++)
              if (!rem[j]) poly2.push(
                {
                  X: poly[j].X,
                  Y: poly[j].Y
                }
              );
            poly2.push(
              {
                X: poly[plen - 1].X,
                Y: poly[plen - 1].Y
              }
            );
            if (addlast) poly.pop();
            if (!rem.length) break;
            else poly = poly2;
          }
          plen = poly2.length;
          if (poly2[plen - 1].X === poly2[0].X && poly2[plen - 1].Y === poly2[0].Y) {
            poly2.pop();
          }
          if (poly2.length > 2)
            results.push(poly2);
        }
        if (!isPolygons) {
          results = results[0];
        }
        if (typeof results === "undefined") {
          results = [];
        }
        return results;
      };
      ClipperLib3.JS.PerimeterOfPath = function(path, closed, scale) {
        if (typeof path === "undefined") return 0;
        var sqrt = Math.sqrt;
        var perimeter = 0;
        var p1, p2, p1x = 0, p1y = 0, p2x = 0, p2y = 0;
        var j = path.length;
        if (j < 2) return 0;
        if (closed) {
          path[j] = path[0];
          j++;
        }
        while (--j) {
          p1 = path[j];
          p1x = p1.X;
          p1y = p1.Y;
          p2 = path[j - 1];
          p2x = p2.X;
          p2y = p2.Y;
          perimeter += sqrt((p1x - p2x) * (p1x - p2x) + (p1y - p2y) * (p1y - p2y));
        }
        if (closed) path.pop();
        return perimeter / scale;
      };
      ClipperLib3.JS.PerimeterOfPaths = function(paths, closed, scale) {
        if (!scale) scale = 1;
        var perimeter = 0;
        for (var i = 0; i < paths.length; i++) {
          perimeter += ClipperLib3.JS.PerimeterOfPath(paths[i], closed, scale);
        }
        return perimeter;
      };
      ClipperLib3.JS.ScaleDownPath = function(path, scale) {
        var i, p;
        if (!scale) scale = 1;
        i = path.length;
        while (i--) {
          p = path[i];
          p.X = p.X / scale;
          p.Y = p.Y / scale;
        }
      };
      ClipperLib3.JS.ScaleDownPaths = function(paths, scale) {
        var i, j, p;
        if (!scale) scale = 1;
        i = paths.length;
        while (i--) {
          j = paths[i].length;
          while (j--) {
            p = paths[i][j];
            p.X = p.X / scale;
            p.Y = p.Y / scale;
          }
        }
      };
      ClipperLib3.JS.ScaleUpPath = function(path, scale) {
        var i, p, round = Math.round;
        if (!scale) scale = 1;
        i = path.length;
        while (i--) {
          p = path[i];
          p.X = round(p.X * scale);
          p.Y = round(p.Y * scale);
        }
      };
      ClipperLib3.JS.ScaleUpPaths = function(paths, scale) {
        var i, j, p, round = Math.round;
        if (!scale) scale = 1;
        i = paths.length;
        while (i--) {
          j = paths[i].length;
          while (j--) {
            p = paths[i][j];
            p.X = round(p.X * scale);
            p.Y = round(p.Y * scale);
          }
        }
      };
      ClipperLib3.ExPolygons = function() {
        return [];
      };
      ClipperLib3.ExPolygon = function() {
        this.outer = null;
        this.holes = null;
      };
      ClipperLib3.JS.AddOuterPolyNodeToExPolygons = function(polynode, expolygons) {
        var ep = new ClipperLib3.ExPolygon();
        ep.outer = polynode.Contour();
        var childs = polynode.Childs();
        var ilen = childs.length;
        ep.holes = new Array(ilen);
        var node, n, i, j, childs2, jlen;
        for (i = 0; i < ilen; i++) {
          node = childs[i];
          ep.holes[i] = node.Contour();
          for (j = 0, childs2 = node.Childs(), jlen = childs2.length; j < jlen; j++) {
            n = childs2[j];
            ClipperLib3.JS.AddOuterPolyNodeToExPolygons(n, expolygons);
          }
        }
        expolygons.push(ep);
      };
      ClipperLib3.JS.ExPolygonsToPaths = function(expolygons) {
        var a, i, alen, ilen;
        var paths = new ClipperLib3.Paths();
        for (a = 0, alen = expolygons.length; a < alen; a++) {
          paths.push(expolygons[a].outer);
          for (i = 0, ilen = expolygons[a].holes.length; i < ilen; i++) {
            paths.push(expolygons[a].holes[i]);
          }
        }
        return paths;
      };
      ClipperLib3.JS.PolyTreeToExPolygons = function(polytree) {
        var expolygons = new ClipperLib3.ExPolygons();
        var node, i, childs, ilen;
        for (i = 0, childs = polytree.Childs(), ilen = childs.length; i < ilen; i++) {
          node = childs[i];
          ClipperLib3.JS.AddOuterPolyNodeToExPolygons(node, expolygons);
        }
        return expolygons;
      };
    })();
  }
});

// src/core/toolpath.js
var import_clipper_lib2 = __toESM(require_clipper(), 1);

// src/core/geometry.js
var mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5]
];
var translate = (x, y) => [1, 0, 0, 1, x, y];
var rotate = (deg) => {
  const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return [c, s, -s, c, 0, 0];
};
var det = (m) => m[0] * m[3] - m[1] * m[2];
function invert(m) {
  const d = det(m);
  if (!isFinite(d) || Math.abs(d) < 1e-12) return null;
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
}
var apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
var emptyBox = () => ({ x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
var addPt = (b, x, y) => {
  if (x < b.x0) b.x0 = x;
  if (y < b.y0) b.y0 = y;
  if (x > b.x1) b.x1 = x;
  if (y > b.y1) b.y1 = y;
  return b;
};
var isEmpty = (b) => !(b.x1 >= b.x0 && b.y1 >= b.y0);
var union = (a, b) => isEmpty(b) ? a : isEmpty(a) ? b : { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) };
var boxOfLines = (lines) => {
  const b = emptyBox();
  for (const l of lines) for (const p of l.pts) addPt(b, p[0], p[1]);
  return b;
};
var boxCorners = (b) => [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
var transformBox = (b, m) => {
  const r = emptyBox();
  for (const [x, y] of boxCorners(b)) addPt(r, ...apply(m, x, y));
  return r;
};
var polyLength = (pts) => {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return s;
};
var polyArea = (pts) => {
  let s = 0;
  for (let i = 0, n = pts.length; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    s += p[0] * q[1] - q[0] * p[1];
  }
  return s / 2;
};
function pointInPoly(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

// src/core/path.js
var ARGC = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
function parsePath(d) {
  const out = [];
  let i = 0;
  const n = d.length;
  const ws = () => {
    while (i < n && /[\s,]/.test(d[i])) i++;
  };
  const num = () => {
    ws();
    const m = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(d.slice(i, i + 40));
    if (!m) throw new Error(`Tracciato non valido alla posizione ${i}`);
    i += m[0].length;
    return +m[0];
  };
  const flag = () => {
    ws();
    const c = d[i++];
    if (c !== "0" && c !== "1") throw new Error("Arco non valido nel tracciato");
    return +c;
  };
  let cx = 0, cy = 0, sx = 0, sy = 0, px = 0, py = 0, prev = "", cmd = "";
  while (true) {
    ws();
    if (i >= n) break;
    if (/[a-zA-Z]/.test(d[i])) {
      cmd = d[i++];
      if (ARGC[cmd.toUpperCase()] === void 0) throw new Error(`Comando di tracciato sconosciuto: ${cmd}`);
    } else if (!cmd || cmd === "z" || cmd === "Z") throw new Error("Tracciato non valido");
    if (!out.length && cmd.toUpperCase() !== "M") throw new Error("Il tracciato deve iniziare con M");
    const U = cmd.toUpperCase(), rel = cmd !== U, ox = rel ? cx : 0, oy = rel ? cy : 0;
    if (U === "M") {
      cx = num() + ox;
      cy = num() + oy;
      sx = cx;
      sy = cy;
      out.push(["M", cx, cy]);
      cmd = rel ? "l" : "L";
    } else if (U === "L") {
      cx = num() + ox;
      cy = num() + oy;
      out.push(["L", cx, cy]);
    } else if (U === "H") {
      cx = num() + ox;
      out.push(["L", cx, cy]);
    } else if (U === "V") {
      cy = num() + oy;
      out.push(["L", cx, cy]);
    } else if (U === "C" || U === "S") {
      let x1, y1;
      if (U === "C") {
        x1 = num() + ox;
        y1 = num() + oy;
      } else {
        x1 = "CS".includes(prev) && prev ? 2 * cx - px : cx;
        y1 = "CS".includes(prev) && prev ? 2 * cy - py : cy;
      }
      const x2 = num() + ox, y2 = num() + oy, x = num() + ox, y = num() + oy;
      out.push(["C", x1, y1, x2, y2, x, y]);
      px = x2;
      py = y2;
      cx = x;
      cy = y;
    } else if (U === "Q" || U === "T") {
      let qx, qy;
      if (U === "Q") {
        qx = num() + ox;
        qy = num() + oy;
      } else {
        const q = prev === "Q" || prev === "T";
        qx = q ? 2 * cx - px : cx;
        qy = q ? 2 * cy - py : cy;
      }
      const x = num() + ox, y = num() + oy;
      out.push(["C", cx + 2 / 3 * (qx - cx), cy + 2 / 3 * (qy - cy), x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), x, y]);
      px = qx;
      py = qy;
      cx = x;
      cy = y;
    } else if (U === "A") {
      const rx = num(), ry = num(), rot = num(), la = flag(), sw = flag(), x = num() + ox, y = num() + oy;
      for (const c of arcToCubics(cx, cy, rx, ry, rot, la, sw, x, y)) out.push(c);
      cx = x;
      cy = y;
    } else {
      out.push(["Z"]);
      cx = sx;
      cy = sy;
    }
    prev = U;
  }
  return out;
}
function arcToCubics(x0, y0, rx, ry, rot, la, sw, x, y) {
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  if (!rx || !ry || x0 === x && y0 === y) return [["L", x, y]];
  const f = rot * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), dx = (x0 - x) / 2, dy = (y0 - y) / 2;
  const xp = c * dx + s * dy, yp = -s * dx + c * dy;
  const l = xp * xp / (rx * rx) + yp * yp / (ry * ry);
  if (l > 1) {
    rx *= Math.sqrt(l);
    ry *= Math.sqrt(l);
  }
  const k = (la === sw ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp)));
  const cxp = k * rx * yp / ry, cyp = -k * ry * xp / rx, cx = c * cxp - s * cyp + (x0 + x) / 2, cy = s * cxp + c * cyp + (y0 + y) / 2;
  const a0 = Math.atan2((yp - cyp) / ry, (xp - cxp) / rx);
  let da = Math.atan2((-yp - cyp) / ry, (-xp - cxp) / rx) - a0;
  if (sw && da < 0) da += 2 * Math.PI;
  if (!sw && da > 0) da -= 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 2) - 1e-9)), st = da / n, t = 4 / 3 * Math.tan(st / 4), r = [];
  const P2 = (u, v) => [cx + c * rx * u - s * ry * v, cy + s * rx * u + c * ry * v];
  for (let i = 0; i < n; i++) {
    const a = a0 + i * st, b = a + st, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    r.push(["C", ...P2(ca - t * sa, sa + t * ca), ...P2(cb + t * sb, sb - t * cb), ...i === n - 1 ? [x, y] : P2(cb, sb)]);
  }
  return r;
}
function flatten(cmds, m, tol = 0.02) {
  const out = [];
  let cur = null, sx = 0, sy = 0, lx = 0, ly = 0;
  const start = (x, y) => {
    cur = { pts: [[x, y]], closed: false };
    out.push(cur);
  };
  for (const c of cmds) {
    if (c[0] === "M") {
      [lx, ly] = apply(m, c[1], c[2]);
      sx = lx;
      sy = ly;
      cur = null;
    } else if (c[0] === "L") {
      if (!cur) start(lx, ly);
      [lx, ly] = apply(m, c[1], c[2]);
      cur.pts.push([lx, ly]);
    } else if (c[0] === "C") {
      if (!cur) start(lx, ly);
      const [x1, y1] = apply(m, c[1], c[2]), [x2, y2] = apply(m, c[3], c[4]), [x, y] = apply(m, c[5], c[6]);
      const dd = Math.max(Math.hypot(lx - 2 * x1 + x2, ly - 2 * y1 + y2), Math.hypot(x1 - 2 * x2 + x, y1 - 2 * y2 + y));
      const n = Math.min(400, Math.max(1, Math.ceil(Math.sqrt(0.75 * dd / tol))));
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, e = 3 * u * t * t, f = t * t * t;
        cur.pts.push([a * lx + b * x1 + e * x2 + f * x, a * ly + b * y1 + e * y2 + f * y]);
      }
      lx = x;
      ly = y;
    } else {
      if (cur) {
        const p = cur.pts, q = p[p.length - 1];
        if (p.length > 1 && Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) < 1e-6) p.pop();
        cur.closed = p.length > 2;
      }
      lx = sx;
      ly = sy;
      cur = null;
    }
  }
  for (const l of out) {
    const p = l.pts, q = p[p.length - 1];
    if (!l.closed && p.length > 3 && Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) < 1e-6) {
      p.pop();
      l.closed = true;
    }
  }
  return out.filter((l) => l.pts.length > 1);
}

// src/core/shapes.js
var K = 0.5522847498;
var ell = (cx, cy, rx, ry) => [["M", cx + rx, cy], ["C", cx + rx, cy + K * ry, cx + K * rx, cy + ry, cx, cy + ry], ["C", cx - K * rx, cy + ry, cx - rx, cy + K * ry, cx - rx, cy], ["C", cx - rx, cy - K * ry, cx - K * rx, cy - ry, cx, cy - ry], ["C", cx + K * rx, cy - ry, cx + rx, cy - K * ry, cx + rx, cy], ["Z"]];
function rectCmds(w, h, r = 0) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (!r) return [["M", 0, 0], ["L", w, 0], ["L", w, h], ["L", 0, h], ["Z"]];
  const k = r * (1 - K);
  return [["M", r, 0], ["L", w - r, 0], ["C", w - k, 0, w, k, w, r], ["L", w, h - r], ["C", w, h - k, w - k, h, w - r, h], ["L", r, h], ["C", k, h, 0, h - k, 0, h - r], ["L", 0, r], ["C", 0, k, k, 0, r, 0], ["Z"]];
}
function polygonCmds(sides, r, star = 0) {
  const n = Math.max(3, Math.min(60, Math.round(sides))), c = [], tot = star ? n * 2 : n;
  for (let i = 0; i < tot; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / tot, q = star && i % 2 ? r * star : r;
    c.push([i ? "L" : "M", r + q * Math.cos(a), r + q * Math.sin(a)]);
  }
  c.push(["Z"]);
  return c;
}
var cache = /* @__PURE__ */ new Map();
var parseCached = (d) => {
  let c = cache.get(d);
  if (!c) {
    c = parsePath(d);
    if (cache.size > 500) cache.clear();
    cache.set(d, c);
  }
  return c;
};
function localCmds(o) {
  switch (o.type) {
    case "rect":
      return rectCmds(o.w, o.h, o.r || 0);
    case "ellipse":
      return ell(o.w / 2, o.h / 2, o.w / 2, o.h / 2);
    case "line":
      return [["M", 0, 0], ["L", o.dx, o.dy]];
    case "polygon":
      return polygonCmds(o.sides, o.radius, o.star || 0);
    case "path":
    case "text":
    case "code":
      return o.d ? parseCached(o.d) : [];
    default:
      return [];
  }
}
var objectLines = (o, tol = 0.02) => flatten(localCmds(o), o.m, tol);
var isBox = (o) => o.type === "image" || o.type === "gcode";
function localBox(o) {
  if (isBox(o)) return { x0: 0, y0: 0, x1: o.w, y1: o.h };
  if (o._lb && o._lbk === lbKey(o)) return o._lb;
  const b = boxOfLines(flatten(localCmds(o), [1, 0, 0, 1, 0, 0], 0.02));
  Object.defineProperty(o, "_lb", { value: b, enumerable: false, configurable: true, writable: true });
  Object.defineProperty(o, "_lbk", { value: lbKey(o), enumerable: false, configurable: true, writable: true });
  return b;
}
var lbKey = (o) => o.type + "|" + o.w + "|" + o.h + "|" + o.r + "|" + o.dx + "|" + o.dy + "|" + o.sides + "|" + o.radius + "|" + o.star + "|" + (o.d || "").length + (o.d || "").slice(0, 60) + (o.d || "").slice(-60);
function objectBox(o) {
  if (isBox(o)) return transformBox(localBox(o), o.m);
  const straight = !o.m[1] && !o.m[2];
  if (straight) {
    const b = localBox(o);
    return b.x1 >= b.x0 ? transformBox(b, o.m) : emptyBox();
  }
  return boxOfLines(objectLines(o, 0.05));
}
var imageQuad = (o) => [[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]].map(([x, y]) => apply(o.m, x, y));

// src/core/ops.js
var import_clipper_lib = __toESM(require_clipper(), 1);
var C = 1e4;
var F = import_clipper_lib.default.PolyFillType;
var T = import_clipper_lib.default.ClipType;
var toC = (P2) => P2.map((p) => p.map((q) => ({ X: Math.round(q[0] * C), Y: Math.round(q[1] * C) })));
var fromC = (P2) => P2.map((p) => p.map((q) => [q.X / C, q.Y / C]));
var linesOf = (polys, closed = true) => polys.map((pts) => ({ pts, closed }));
var dOf = (polys, closed = true, dg = 3) => polys.map((p) => p.map((q, i) => (i ? "L" : "M") + +q[0].toFixed(dg) + " " + +q[1].toFixed(dg)).join("") + (closed ? "Z" : "")).join("");
var norm = (polys, rule = "evenodd") => fromC(import_clipper_lib.default.Clipper.SimplifyPolygons(toC(polys), rule === "evenodd" ? F.pftEvenOdd : F.pftNonZero));
function offset(polys, d, round = true) {
  const o = new import_clipper_lib.default.ClipperOffset(3, 0.01 * C), s = new import_clipper_lib.default.Paths();
  o.AddPaths(import_clipper_lib.default.Clipper.SimplifyPolygons(toC(polys), F.pftEvenOdd), round ? import_clipper_lib.default.JoinType.jtRound : import_clipper_lib.default.JoinType.jtMiter, import_clipper_lib.default.EndType.etClosedPolygon);
  o.Execute(s, d * C);
  return fromC(s).filter((p) => p.length > 2);
}
var outerOnly = (polys) => norm(polys).filter((p) => polyArea(p) > 0);
var move = (polys, dx, dy) => polys.map((p) => p.map((q) => [q[0] + dx, q[1] + dy]));
var turn = (polys, deg, cx = 0, cy = 0) => {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return polys.map((p) => p.map((q) => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]));
};
var box = (polys) => boxOfLines(linesOf(polys));
function simplify(pts, tol, closed = false) {
  if (pts.length < 4) return pts;
  if (closed) {
    let k = 0, d = -1;
    for (let i = 1; i < pts.length; i++) {
      const q = (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2;
      if (q > d) {
        d = q;
        k = i;
      }
    }
    return [...simplify(pts.slice(0, k + 1), tol), ...simplify([...pts.slice(k), pts[0]], tol).slice(1, -1)];
  }
  const keep = new Uint8Array(pts.length), st = [[0, pts.length - 1]];
  keep[0] = keep[pts.length - 1] = 1;
  while (st.length) {
    const [a, b] = st.pop(), [ax, ay] = pts[a], dx = pts[b][0] - ax, dy = pts[b][1] - ay, L = dx * dx + dy * dy;
    let m = 0, k = -1;
    for (let i = a + 1; i < b; i++) {
      const px = pts[i][0] - ax, py = pts[i][1] - ay, t = L ? Math.max(0, Math.min(1, (px * dx + py * dy) / L)) : 0, q = (px - t * dx) ** 2 + (py - t * dy) ** 2;
      if (q > m) {
        m = q;
        k = i;
      }
    }
    if (m > tol * tol) {
      keep[k] = 1;
      st.push([a, k], [k, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}
function segments(pts, { closed, tabs, dash, overcut = 0 }) {
  const L = polyLength(pts);
  if (closed && overcut > 0 && !tabs?.n && !dash) {
    const o = pts.slice();
    let left = Math.min(overcut, L);
    for (let i = 1; i < pts.length && left > 0; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l <= left) {
        o.push(b);
        left -= l;
      } else {
        o.push([a[0] + (b[0] - a[0]) * left / l, a[1] + (b[1] - a[1]) * left / l]);
        left = 0;
      }
    }
    return [{ on: true, pts: o }];
  }
  const cuts = [];
  if (tabs?.n > 0 && closed && L > tabs.n * tabs.w * 2) for (let i = 0; i < tabs.n; i++) {
    const c = L * (i + 0.5) / tabs.n;
    cuts.push([c - tabs.w / 2, c + tabs.w / 2]);
  }
  else if (dash && dash[0] > 0 && dash[1] > 0) {
    const n = Math.max(1, Math.round((L + (closed ? 0 : dash[1])) / (dash[0] + dash[1]))), k = L / (n * (dash[0] + dash[1]) - (closed ? 0 : dash[1]));
    for (let i = 0; i < n; i++) {
      const a = k * (i * (dash[0] + dash[1]) + dash[0]), b = Math.min(L, a + k * dash[1]);
      if (b - a > 1e-6 && a < L - 1e-6) cuts.push([a, b]);
    }
  }
  if (!cuts.length) return [{ on: true, pts }];
  const marks = cuts.flat(), out = [{ on: true, pts: [pts[0]] }];
  let s = 0, m = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (m < marks.length && marks[m] <= s + l + 1e-9 && l > 0) {
      const t = Math.max(0, Math.min(1, (marks[m] - s) / l)), p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      out[out.length - 1].pts.push(p);
      out.push({ on: m % 2 === 1, pts: [p] });
      m++;
    }
    out[out.length - 1].pts.push(b);
    s += l;
  }
  return out.filter((q) => polyLength(q.pts) > 1e-6);
}

// src/core/ordine.js
var d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
var dist = (a, b) => Math.sqrt(d2(a, b));
var bx = (pts) => boxOfLines([{ pts }]);
var hit = (a, b, t = 0) => a.x0 <= b.x1 + t && b.x0 <= a.x1 + t && a.y0 <= b.y1 + t && b.y0 <= a.y1 + t;
function annida(lines) {
  const it = lines.map((l, i) => ({ l, i, b: bx(l.pts), area: l.closed ? Math.abs(polyArea(l.pts)) : 0, depth: 0, up: null }));
  if (it.length > 4e3) return it;
  const shut = it.filter((a) => a.l.closed);
  for (const a of it) {
    const p = a.l.pts[0], q = a.l.pts[a.l.pts.length >> 1];
    for (const b of shut) if (a !== b && b.area > a.area && p[0] >= b.b.x0 && p[0] <= b.b.x1 && p[1] >= b.b.y0 && p[1] <= b.b.y1 && pointInPoly(b.l.pts, p[0], p[1]) && (a.l.closed || pointInPoly(b.l.pts, q[0], q[1]))) {
      a.depth++;
      if (!a.up || b.area < a.up.area) a.up = b;
    }
  }
  return it;
}
function breve(items, from, limit = 250) {
  const pool = items.slice(), seq = [];
  let p = from;
  const cand = (a) => {
    const n2 = a.l.pts.length;
    if (!a.l.closed) return [0, n2 - 1];
    const st = Math.max(1, Math.floor(n2 / 24)), r = [];
    for (let k = 0; k < n2; k += st) r.push(k);
    return r;
  };
  for (const a of pool) a.c ||= cand(a);
  while (pool.length) {
    let bi = 0, bd = Infinity, bs = 0;
    for (let i = 0; i < pool.length; i++) {
      const a2 = pool[i], b = a2.b;
      const ex = Math.max(b.x0 - p[0], 0, p[0] - b.x1), ey = Math.max(b.y0 - p[1], 0, p[1] - b.y1);
      if (ex * ex + ey * ey >= bd) continue;
      for (const k of a2.c) {
        const q = d2(a2.l.pts[k], p);
        if (q < bd) {
          bd = q;
          bi = i;
          bs = k;
        }
      }
    }
    const a = pool.splice(bi, 1)[0];
    seq.push({ it: a, s: bs });
    p = fine(seq.at(-1));
  }
  const n = seq.length;
  if (n < 4 || n > 1500) return seq;
  const t0 = Date.now();
  let better = true;
  while (better && Date.now() - t0 < limit) {
    better = false;
    const A = [from, ...seq.map(inizio)], Z = [from, ...seq.map(fine)];
    for (let i = 1; i < n && !better; i++) for (let j = i + 1; j <= n; j++) {
      const old = dist(Z[i - 1], A[i]) + (j < n ? dist(Z[j], A[j + 1]) : 0), neu = dist(Z[i - 1], Z[j]) + (j < n ? dist(A[i], A[j + 1]) : 0);
      if (neu < old - 1e-6) {
        const r = seq.slice(i - 1, j).reverse().map(gira);
        seq.splice(i - 1, r.length, ...r);
        better = true;
        break;
      }
    }
    if (!better) {
      let g = 0;
      for (let i = 0; i < n; i++) {
        const e = seq[i];
        if (!e.it.l.closed) continue;
        const a = i ? fine(seq[i - 1]) : from, z = i + 1 < n ? inizio(seq[i + 1]) : null;
        let bs = e.s, bd = dist(a, e.it.l.pts[bs]) + (z ? dist(e.it.l.pts[bs], z) : 0);
        for (const k of e.it.c) {
          const q = dist(a, e.it.l.pts[k]) + (z ? dist(e.it.l.pts[k], z) : 0);
          if (q < bd - 1e-6) {
            g += bd - q;
            bd = q;
            bs = k;
          }
        }
        e.s = bs;
      }
      if (g > 0.5) better = true;
    }
  }
  return seq;
}
var inizio = (e) => e.it.l.pts[e.s];
var fine = (e) => e.it.l.closed ? e.it.l.pts[e.s] : e.s ? e.it.l.pts[0] : e.it.l.pts.at(-1);
var gira = (e) => e.it.l.closed ? e : { it: e.it, s: e.s ? 0 : e.it.l.pts.length - 1 };
function rifinisci(seq, from) {
  let C2 = [0], P2 = [from];
  const back = [];
  for (const e of seq) {
    const l = e.it.l, n = l.pts.length, c = e.it.c || (l.closed ? [0] : [0, n - 1]), nc = new Array(c.length), b = new Int32Array(c.length);
    for (let i = 0; i < c.length; i++) {
      const a = l.pts[c[i]];
      let m = Infinity;
      for (let j = 0; j < P2.length; j++) {
        const v = C2[j] + dist(P2[j], a);
        if (v < m) {
          m = v;
          b[i] = j;
        }
      }
      nc[i] = m;
    }
    back.push(b);
    C2 = nc;
    P2 = c.map((k2) => l.closed ? l.pts[k2] : k2 ? l.pts[0] : l.pts[n - 1]);
  }
  let k = C2.indexOf(Math.min(...C2));
  for (let i = seq.length - 1; i >= 0; i--) {
    const e = seq[i];
    e.s = (e.it.c || (e.it.l.closed ? [0] : [0, e.it.l.pts.length - 1]))[k];
    k = back[i][k];
  }
  return seq;
}
var stendi = (e) => {
  const l = e.it.l;
  let p;
  if (l.closed) {
    p = [...l.pts.slice(e.s), ...l.pts.slice(0, e.s)];
    p.push(p[0]);
  } else p = e.s ? l.pts.slice().reverse() : l.pts;
  const r = p.slice();
  r.closed = l.closed;
  r.depth = e.it.depth;
  return r;
};
function orderPaths(lines, innerFirst, from = [0, 0], { perPiece = true } = {}) {
  const all = annida(lines), out = [];
  let p = from;
  const run = (L) => {
    for (const e of breve(L, p)) {
      out.push(e);
      p = fine(e);
    }
  }, esci = () => rifinisci(out, from).map(stendi);
  if (!innerFirst || all.length > 4e3) {
    run(all);
    return esci();
  }
  const byDepth = (L) => {
    for (const d of [...new Set(L.map((a) => a.depth))].sort((a, b) => b - a)) run(L.filter((a) => a.depth === d));
  };
  if (!perPiece) {
    byDepth(all);
    return esci();
  }
  const root = (a) => {
    while (a.up) a = a.up;
    return a;
  }, kids = /* @__PURE__ */ new Map();
  for (const a of all) if (a.up) {
    const r = root(a);
    if (!kids.has(r)) kids.set(r, []);
    kids.get(r).push(a);
  }
  for (const e of breve(all.filter((a) => !a.up), p)) {
    const k = kids.get(e.it);
    if (k) byDepth(k);
    if (k && e.it.l.closed) run([e.it]);
    else {
      out.push(e);
      p = fine(e);
    }
  }
  return esci();
}
function togliDoppi(paths, tol = 0.02) {
  const cell = 2, G = /* @__PURE__ */ new Map(), tot = paths.reduce((s, p) => s + p.length, 0);
  if (tot > 2e5) return { paths, saved: 0 };
  let saved = 0;
  const out = [];
  const each = (a, b, f) => {
    const L = dist(a, b), n = Math.max(1, Math.ceil(L / cell * 2));
    let last2 = null;
    for (let i = 0; i <= n; i++) {
      const k = Math.round((a[0] + (b[0] - a[0]) * i / n) / cell) * 65536 + Math.round((a[1] + (b[1] - a[1]) * i / n) / cell);
      if (k !== last2) f(last2 = k);
    }
  };
  const ld = (a, u, p) => Math.abs((p[0] - a[0]) * u[1] - (p[1] - a[1]) * u[0]);
  for (const p of paths) {
    let cur = [p[0]], cut = false;
    const parts = [], mine = [];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], L = dist(a, b);
      if (L < 1e-9) continue;
      const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], seen = /* @__PURE__ */ new Set(), iv = [];
      each(a, b, (k0) => {
        for (const k of [k0, k0 + 1, k0 - 1, k0 + 65536, k0 - 65536]) for (const s of G.get(k) || []) {
          if (seen.has(s)) continue;
          seen.add(s);
          if (Math.abs(s.u[0] * u[0] + s.u[1] * u[1]) < 0.999) continue;
          if (L >= s.L ? ld(a, u, s.a) > tol || ld(a, u, s.b) > tol : ld(s.a, s.u, a) > tol || ld(s.a, s.u, b) > tol) continue;
          const t0 = (s.a[0] - a[0]) * u[0] + (s.a[1] - a[1]) * u[1], t1 = (s.b[0] - a[0]) * u[0] + (s.b[1] - a[1]) * u[1], lo = Math.max(0, Math.min(t0, t1)), hi = Math.min(L, Math.max(t0, t1));
          if (hi - lo > tol) iv.push([lo, hi]);
        }
      });
      mine.push({ a, b, u, L });
      const at = (t2) => [a[0] + u[0] * t2, a[1] + u[1] * t2];
      let t = 0;
      if (iv.length) {
        iv.sort((x, y) => x[0] - y[0]);
        for (const [lo, hi] of iv) {
          if (hi <= t) continue;
          if (lo > t + tol) cur.push(at(lo));
          if (cur.length > 1) parts.push(cur);
          saved += hi - Math.max(lo, t);
          t = hi;
          cur = [at(t)];
          cut = true;
        }
      }
      if (L - t > (t ? tol : 0)) cur.push(b);
      else cur = [b];
    }
    for (const s of mine) each(s.a, s.b, (k) => {
      let g = G.get(k);
      if (!g) G.set(k, g = []);
      g.push(s);
    });
    if (!cut) {
      out.push(p);
      continue;
    }
    if (cur.length > 1) parts.push(cur);
    if (p.closed && parts.length > 1) {
      const f = parts[0], z = parts.at(-1);
      if (dist(f[0], p[0]) < 1e-9 && dist(z.at(-1), p[0]) < 1e-9) {
        parts.pop();
        parts[0] = [...z, ...f.slice(1)];
      }
    }
    for (const q of parts) {
      q.closed = false;
      q.depth = p.depth;
      out.push(q);
    }
  }
  return { paths: out, saved };
}
function ingresso(pts, len, { others = [], area = null } = {}) {
  if (!pts.closed || !(len > 0)) return pts;
  const P2 = pts.slice(0, -1), n = P2.length, inner = (pts.depth || 0) % 2 === 1, cand = P2.map((a, i) => [dist(a, P2[(i + 1) % n]), i]).sort((a, b) => b[0] - a[0]).slice(0, 12);
  for (const [L, i] of cand) for (const sg of [1, -1]) {
    const a = P2[i], b = P2[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = [-u[1] * sg, u[0] * sg], q = (t) => [m[0] + (w[0] - u[0]) * len * Math.SQRT1_2 * t, m[1] + (w[1] - u[1]) * len * Math.SQRT1_2 * t];
    if (![0.05, 0.35, 0.7, 1].every((t) => {
      const [x, y] = q(t);
      return pointInPoly(P2, x, y) === inner && (!area || x >= area.x0 && x <= area.x1 && y >= area.y0 && y <= area.y1) && !others.some((o) => o !== pts && (inner ? o.depth === pts.depth + 1 : (o.depth || 0) % 2 === 0) && o.closed && pointInPoly(o, x, y) !== pointInPoly(o, m[0], m[1]));
    })) continue;
    const r = [m, ...P2.slice(i + 1), ...P2.slice(0, i + 1), m];
    r.closed = true;
    r.depth = pts.depth;
    r.lead = q(1);
    return r;
  }
  return pts;
}
function concentrici(polys, interval, max = 4e3) {
  const out = [];
  let P2 = offset(polys, -interval / 2);
  while (P2.length) {
    for (const p of P2) {
      const q = simplify(p, 8e-3, true);
      if (q.length > 2) out.push({ pts: q, closed: true });
    }
    if (out.length > max) throw new Error("Il riempimento a contorni \xE8 troppo fitto: aumenta la distanza tra le linee.");
    P2 = offset(P2, -interval);
  }
  return out;
}
function isole(lines) {
  const it = lines.filter((l) => l.closed).map((l) => ({ l, b: bx(l.pts), g: -1 })), G = [];
  if (it.length > 3e3) return [it.map((a) => a.l)];
  for (const a of it) {
    const q = G.filter((g2) => hit(g2.b, a.b, 0.05));
    if (!q.length) {
      G.push({ b: { ...a.b }, L: [a.l] });
      continue;
    }
    const g = q[0];
    g.L.push(a.l);
    const grow = (b) => {
      g.b.x0 = Math.min(g.b.x0, b.x0);
      g.b.y0 = Math.min(g.b.y0, b.y0);
      g.b.x1 = Math.max(g.b.x1, b.x1);
      g.b.y1 = Math.max(g.b.y1, b.y1);
    };
    grow(a.b);
    for (const o of q.slice(1)) {
      g.L.push(...o.L);
      grow(o.b);
      G.splice(G.indexOf(o), 1);
    }
  }
  for (let again = true; again; ) {
    again = false;
    for (let i = 0; i < G.length && !again; i++) for (let j = i + 1; j < G.length; j++) if (hit(G[i].b, G[j].b, 0.05)) {
      const o = G.splice(j, 1)[0];
      G[i].L.push(...o.L);
      G[i].b = { x0: Math.min(G[i].b.x0, o.b.x0), y0: Math.min(G[i].b.y0, o.b.y0), x1: Math.max(G[i].b.x1, o.b.x1), y1: Math.max(G[i].b.y1, o.b.y1) };
      again = true;
      break;
    }
  }
  const r = [];
  let p = [0, 1e9];
  const c = (g) => [(g.b.x0 + g.b.x1) / 2, (g.b.y0 + g.b.y1) / 2];
  while (G.length) {
    let k = 0;
    for (let i = 1; i < G.length; i++) if (d2(c(G[i]), p) < d2(c(G[k]), p)) k = i;
    const g = G.splice(k, 1)[0];
    p = c(g);
    r.push(g.L);
  }
  return r;
}

// src/core/gcode.js
var fmt = (v) => {
  const s = (Math.round(v * 1e3) / 1e3).toFixed(3).replace(/\.?0+$/, "");
  return s === "-0" ? "0" : s;
};
function toGcode(M, { sMax = 1e3, returnTo = null, map = null, m3 = null, aria = null } = {}) {
  const out = ["G21", "G90", "G17", "G94", "M5 S0"];
  let px = null, py = null, pf = null, ps = null, mode = "", on2 = false, cur = "M4", aperta = false;
  for (let i = 0; i < M.n; i++) {
    if (map) map[i] = out.length;
    const vuole = !!aria?.has(M.g[i]);
    if (vuole !== aperta && M.f[i] === 0) {
      if (on2) {
        out.push("M5 S0");
        ps = 0;
        on2 = false;
      }
      out.push(vuole ? "M8" : "M9");
      aperta = vuole;
    }
    const want = m3?.has(M.g[i]) ? "M3" : "M4";
    if (on2 && want !== cur && M.f[i] === 0) {
      out.push("M5 S0");
      ps = 0;
      on2 = false;
    }
    if (!on2) cur = want;
    const x = fmt(M.x[i]), y = fmt(M.y[i]), rapid = M.f[i] === 0;
    if (rapid) {
      if (x === px && y === py) continue;
      out.push("G0" + (x !== px ? "X" + x : "") + (y !== py ? "Y" + y : "") + (ps !== 0 ? "S0" : ""));
      mode = "G0";
      ps = 0;
      if (!on2) {
        out.push(cur + " S0");
        on2 = true;
      }
    } else {
      if (!on2) {
        out.push(cur + " S0");
        on2 = true;
        ps = 0;
      }
      if (x === px && y === py) continue;
      const s = M.s[i] > 0 ? Math.max(1, Math.min(sMax, Math.round(M.s[i] * sMax))) : 0, f = Math.round(M.f[i]);
      out.push((mode !== "G1" ? "G1" : "") + (x !== px ? "X" + x : "") + (y !== py ? "Y" + y : "") + (s !== ps ? "S" + s : "") + (f !== pf ? "F" + f : ""));
      mode = "G1";
      ps = s;
      pf = f;
    }
    px = x;
    py = y;
  }
  out.push("M5 S0");
  if (aperta) out.push("M9");
  if (returnTo) out.push(`G0X${fmt(returnTo[0])}Y${fmt(returnTo[1])}`);
  out.push("G4 P0.01");
  return out;
}
function fingerprint(M) {
  let h = 2166136261;
  const mix = (v) => {
    h = Math.imul(h ^ v, 16777619);
  };
  mix(M.n);
  for (let i = 0; i < M.n; i++) {
    mix(Math.round(M.x[i] * 1e3));
    mix(Math.round(M.y[i] * 1e3));
    mix(Math.round(M.s[i] * 1e3));
    mix(Math.round(M.f[i]));
  }
  return (h >>> 0).toString(16);
}
function resumeFrom(M, map, line, planner = 24) {
  let i = 0;
  const lim = Math.max(0, line - planner);
  let a = 0, b = M.n;
  while (a < b) {
    const m = a + b >> 1;
    if (map[m] <= lim) a = m + 1;
    else b = m;
  }
  i = Math.max(0, a - 1);
  while (i > 0 && M.f[i] !== 0) i--;
  const cut = (k) => M[k].slice(i, M.n);
  return { n: M.n - i, x: cut("x"), y: cut("y"), s: cut("s"), f: cut("f"), g: cut("g"), start: i };
}
var ALLOWED_G = /* @__PURE__ */ new Set([0, 1, 4, 17, 21, 90, 94]);
var ALLOWED_M = /* @__PURE__ */ new Set([4, 5]);
function verifyGcode(lines, { bounds = null, sMax = 1e3, maxFeed = Infinity, allowM3 = false, allowAir = false } = {}) {
  const errors = [];
  let x = 0, y = 0, s = 0, f = 0, g = 0, m = 5, known = false, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, burn = 0, maxS = 0, maxLen = 0, bytes = 0, out = false, air = false;
  const err = (i, t) => {
    if (errors.length < 20) errors.push(`Riga ${i + 1}: ${t}`);
  };
  lines.forEach((ln, i) => {
    bytes += ln.length + 1;
    if (ln.length > maxLen) maxLen = ln.length;
    if (ln.length > 78) err(i, "riga troppo lunga");
    const w = ln.match(/[A-Z][-+0-9.]+/g) || [];
    if (w.join("") !== ln.replace(/\s/g, "")) return err(i, "testo non riconosciuto");
    let nx = x, ny = y, mv = false, dwell = false;
    for (const t of w) {
      const c = t[0], v = +t.slice(1);
      if (!isFinite(v)) {
        err(i, "numero non valido");
        continue;
      }
      if (c === "G") {
        if (!ALLOWED_G.has(v)) err(i, `comando G${v} non previsto`);
        if (v === 0 || v === 1) g = v;
        if (v === 4) dwell = true;
      } else if (c === "M") {
        if (allowAir && (v === 8 || v === 9)) {
          air = v === 8;
          continue;
        }
        if (!ALLOWED_M.has(v) && !(v === 3 && allowM3)) err(i, `comando M${v} non previsto`);
        m = v;
      } else if (c === "X") {
        nx = v;
        mv = true;
      } else if (c === "Y") {
        ny = v;
        mv = true;
      } else if (c === "S") s = v;
      else if (c === "F") f = v;
      else if (!(c === "P" && dwell)) err(i, `parola ${c} non prevista`);
    }
    if (s < 0 || s > sMax) err(i, `potenza S${s} fuori scala`);
    if (f > maxFeed + 0.5) err(i, `velocit\xE0 F${f} oltre il massimo`);
    if (s > maxS) maxS = s;
    if (mv) {
      if (g === 0 && s > 0) err(i, "spostamento rapido con potenza diversa da zero");
      if (g === 1 && !(f > 0)) err(i, "movimento senza velocit\xE0");
      if (g === 1 && s > 0) {
        if (m !== 4 && m !== 3) err(i, "potenza richiesta con laser non abilitato");
        if (!known) err(i, "laser acceso prima di raggiungere il punto iniziale");
        burn++;
      }
      x = nx;
      y = ny;
      known = true;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      if (bounds && !out && (x < bounds.x0 - 2e-3 || x > bounds.x1 + 2e-3 || y < bounds.y0 - 2e-3 || y > bounds.y1 + 2e-3)) {
        out = true;
        err(i, `posizione X${x} Y${y} fuori dall\u2019area`);
      }
    }
  });
  if (m !== 5) errors.push("Il programma non termina con il laser spento.");
  if (air) errors.push("Il programma non termina con l\u2019aria spenta.");
  return { ok: !errors.length, errors, box: { x0, y0, x1, y1 }, burn, maxS, bytes, maxLen, count: lines.length };
}
function estimate(M, { accel = 500, rapid = 1e4, baud = 115200, from = [0, 0] } = {}) {
  const n = M.n, t = new Float64Array(n + 1);
  if (!n) return { total: 0, t, serialLimited: false };
  const len = new Float64Array(n), vm = new Float64Array(n), ve = new Float64Array(n + 1), dx = new Float64Array(n), dy = new Float64Array(n);
  let px = from[0], py = from[1];
  const jd = 0.01;
  for (let i = 0; i < n; i++) {
    const a = M.x[i] - px, b = M.y[i] - py, l = Math.hypot(a, b);
    len[i] = l;
    dx[i] = l ? a / l : 0;
    dy[i] = l ? b / l : 0;
    vm[i] = (M.f[i] || rapid) / 60;
    px = M.x[i];
    py = M.y[i];
  }
  for (let i = 1; i < n; i++) {
    if (!len[i] || !len[i - 1]) {
      ve[i] = 0;
      continue;
    }
    const c = -(dx[i] * dx[i - 1] + dy[i] * dy[i - 1]);
    let v = Math.min(vm[i], vm[i - 1]);
    if (c > -0.999999) {
      const sh = Math.sqrt(0.5 * (1 - c));
      v = c > 0.999999 ? 0 : Math.min(v, Math.sqrt(accel * jd * sh / (1 - sh)));
    }
    ve[i] = v;
  }
  for (let i = n - 1; i >= 0; i--) ve[i] = Math.min(ve[i], Math.sqrt(ve[i + 1] ** 2 + 2 * accel * len[i]));
  for (let i = 0; i < n; i++) ve[i + 1] = Math.min(ve[i + 1], Math.sqrt(ve[i] ** 2 + 2 * accel * len[i]));
  let T2 = 0, slow = 0;
  const bps = baud / 10, perLine = 13 / bps;
  for (let i = 0; i < n; i++) {
    const l = len[i], a = ve[i], b = ve[i + 1], v = vm[i];
    let d = 0;
    if (l > 0) {
      const vp = Math.min(v, Math.sqrt((2 * accel * l + a * a + b * b) / 2)), la = (vp * vp - a * a) / (2 * accel), lb = (vp * vp - b * b) / (2 * accel);
      d = (vp - a) / accel + (vp - b) / accel + Math.max(0, l - la - lb) / vp;
    }
    if (d < perLine && l > 0) {
      slow += perLine - d;
      d = perLine;
    }
    T2 += d;
    t[i + 1] = T2;
  }
  return { total: T2, t, serialLimited: slow > T2 * 0.05 };
}

// src/core/gcode-import.js
var cache2 = /* @__PURE__ */ new Map();
function unpackMoves(s) {
  let f = cache2.get(s);
  if (!f) {
    const t = atob(s), b = new Uint8Array(t.length);
    for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
    f = new Float32Array(b.buffer);
    if (cache2.size > 8) cache2.clear();
    cache2.set(s, f);
  }
  return f;
}

// src/core/image.js
function prepareSource({ width, height, data }) {
  const n = width * height, gray = new Uint8Array(n), alpha = new Uint8Array(n);
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    gray[i] = Math.round(0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]);
    alpha[i] = data[p + 3];
  }
  const W = width + 1, sg = new Float64Array(W * (height + 1)), sa = new Float64Array(W * (height + 1));
  for (let y = 0; y < height; y++) {
    let rg = 0, ra = 0;
    for (let x = 0; x < width; x++) {
      const a = alpha[y * width + x];
      rg += gray[y * width + x] * a;
      ra += a;
      const k = (y + 1) * W + x + 1;
      sg[k] = sg[k - W] + rg;
      sa[k] = sa[k - W] + ra;
    }
  }
  return { width, height, gray, alpha, sg, sa };
}
function adjustLut({ brightness = 0, contrast = 0, gamma = 1, invert: inv = false, black = 0, white = 255 }) {
  const c = Math.max(-99, Math.min(99, contrast)) * 2.55, f = 259 * (c + 255) / (255 * (259 - c)), lut = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const q = Math.max(0, Math.min(255, (i - black) * 255 / Math.max(1, white - black)));
    let v = f * (q + brightness * 1.275 - 128) + 128;
    v = Math.max(0, Math.min(255, v));
    v = 255 * Math.pow(v / 255, 1 / Math.max(0.05, gamma));
    if (inv) v = 255 - v;
    lut[i] = v;
  }
  return lut;
}
var KERNELS = {
  floyd: [16, [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]]],
  jarvis: [48, [[1, 0, 7], [2, 0, 5], [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3], [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1]]],
  stucki: [42, [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2], [-2, 2, 1], [-1, 2, 2], [0, 2, 4], [1, 2, 2], [2, 2, 1]]],
  atkinson: [8, [[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]]]
};
var BAYER = (() => {
  let m = [[0]];
  for (let k = 0; k < 3; k++) {
    const n = m.length, r = Array.from({ length: n * 2 }, () => new Array(n * 2));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = m[y][x] * 4;
      r[y][x] = v;
      r[y][x + n] = v + 2;
      r[y + n][x] = v + 3;
      r[y + n][x + n] = v + 1;
    }
    m = r;
  }
  return m;
})();
var SCREEN = (() => {
  const n = 128, h = new Float64Array(257);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[1 + Math.min(255, Math.floor(((Math.cos(2 * Math.PI * x / n) + Math.cos(2 * Math.PI * y / n)) / 4 + 0.5) * 256))]++;
  for (let i = 1; i < 257; i++) h[i] = h[i] / (n * n) + h[i - 1];
  return h;
})();
function autoLevels(src) {
  const h = new Float64Array(256);
  let n = 0;
  for (let i = 0; i < src.gray.length; i++) if (src.alpha[i] > 127) {
    h[src.gray[i]]++;
    n++;
  }
  let a = 0, b = 255, s = 0;
  while (a < 254 && (s += h[a]) < n * 0.01) a++;
  s = 0;
  while (b > a + 1 && (s += h[b]) < n * 0.01) b--;
  return b - a < 16 ? { black: 0, white: 255 } : { black: a, white: b };
}
function blur(g, w, h, r) {
  const t = new Float32Array(g.length), o = new Float32Array(g.length), k = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    let s = 0;
    for (let i = -r; i <= r; i++) s += g[y * w + Math.max(0, Math.min(w - 1, i))];
    for (let x = 0; x < w; x++) {
      t[y * w + x] = s / k;
      s += g[y * w + Math.min(w - 1, x + r + 1)] - g[y * w + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let i = -r; i <= r; i++) s += t[Math.max(0, Math.min(h - 1, i)) * w + x];
    for (let y = 0; y < h; y++) {
      o[y * w + x] = s / k;
      s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x];
    }
  }
  return o;
}
function enhance(g, w, h, { sharpen = 0, edges = false }) {
  if (edges) {
    const b2 = blur(blur(g, w, h, 2), w, h, 2), o2 = new Float32Array(g.length);
    for (let i = 0; i < o2.length; i++) o2[i] = Math.max(0, Math.min(255, 255 * (g[i] + 1) / (b2[i] + 1) * 1.02 - 12));
    return o2;
  }
  if (!sharpen) return g;
  const b = blur(g, w, h, 2), o = new Float32Array(g.length);
  for (let i = 0; i < o.length; i++) o[i] = g[i] >= 254.9 && b[i] >= 254.9 ? 255 : Math.max(0, Math.min(255, g[i] + (g[i] - b[i]) * sharpen / 50));
  return o;
}
var MASKS = { cerchio: (x, y) => (x * 2 - 1) ** 2 + (y * 2 - 1) ** 2 <= 1, arrotondato: (x, y, w, h) => {
  const r = 0.15 * Math.min(w, h), dx = Math.max(r - x * w, x * w - (w - r), 0), dy = Math.max(r - y * h, y * h - (h - r), 0);
  return dx * dx + dy * dy <= r * r;
}, cuore: (x, y) => {
  const a = (x - 0.5) * 2.5, b = (0.46 - y) * 2.5;
  return (a * a + b * b - 1) ** 3 - a * a * b ** 3 <= 0;
}, esagono: (x, y) => Math.abs(x - 0.5) <= 0.5 - Math.abs(y - 0.5) * 0.5 };
function dither(grid, w, h, method, threshold = 128) {
  const out = new Uint8Array(w * h);
  if (method === "grigi" || method === "rilievo") {
    for (let i = 0; i < out.length; i++) out[i] = 255 - Math.round(Math.max(0, Math.min(255, grid[i])));
    return out;
  }
  if (method === "ordinato") {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = grid[y * w + x] + (128 - threshold) < (BAYER[y & 7][x & 7] + 0.5) * 4 ? 255 : 0;
    return out;
  }
  if (method === "retino") {
    const c = 6;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + y) * Math.SQRT1_2, v = (x - y) * Math.SQRT1_2;
      const q = Math.min(255.999, ((Math.cos(2 * Math.PI * u / c) + Math.cos(2 * Math.PI * v / c)) / 4 + 0.5) * 256), k = Math.floor(q), t = SCREEN[k] + (SCREEN[k + 1] - SCREEN[k]) * (q - k);
      out[y * w + x] = 255 - grid[y * w + x] - (128 - threshold) > t * 255 + 1e-3 ? 255 : 0;
    }
    return out;
  }
  if (method === "soglia" || !KERNELS[method]) {
    for (let i = 0; i < out.length; i++) out[i] = grid[i] < threshold ? 255 : 0;
    return out;
  }
  const [div, ker] = KERNELS[method], g = Float32Array.from(grid);
  for (let y = 0; y < h; y++) {
    const rev = y & 1;
    for (let k = 0; k < w; k++) {
      const x = rev ? w - 1 - k : k, i = y * w + x, v = g[i], on2 = v < threshold, e = v - (on2 ? 0 : 255);
      out[i] = on2 ? 255 : 0;
      if (grid[i] >= 254.5) {
        out[i] = 0;
        continue;
      }
      for (const [dx, dy, q] of ker) {
        const X = x + (rev ? -dx : dx), Y = y + dy;
        if (X >= 0 && X < w && Y < h) g[Y * w + X] += e * q / div;
      }
    }
  }
  return out;
}
function rasterize(src, o, { angle = 0, interval = 0.1, pitch = interval, maxCells = 24e6 } = {}) {
  const R = rotate(-angle), q = imageQuad(o).map(([x, y]) => apply(R, x, y)), b = emptyBox();
  for (const p of q) addPt(b, ...p);
  const w = Math.max(1, Math.round((b.x1 - b.x0) / pitch)), h = Math.max(1, Math.round((b.y1 - b.y0) / interval));
  if (w * h > maxCells) throw new Error("Immagine troppo densa: aumenta la distanza tra le linee o riduci le dimensioni.");
  const toLocal = invert(mul(R, o.m));
  if (!toLocal) throw new Error("L\u2019immagine ha dimensione zero.");
  const im = { brightness: 0, contrast: 0, gamma: 1, invert: false, crop: { x: 0, y: 0, w: 1, h: 1 }, ...o.img }, c = im.crop, lut = adjustLut(im);
  const cw = c.w * src.width, ch = c.h * src.height, cx = c.x * src.width, cy = c.y * src.height, kx = cw / o.w, ky = ch / o.h;
  const fx = Math.max(1, (Math.abs(toLocal[0]) * pitch + Math.abs(toLocal[2]) * interval) * kx) / 2, fy = Math.max(1, (Math.abs(toLocal[1]) * pitch + Math.abs(toLocal[3]) * interval) * ky) / 2;
  const inMask = MASKS[im.mask];
  let grid = new Float32Array(w * h).fill(255);
  const W = src.width + 1, sg = src.sg, sa = src.sa;
  const xmin = Math.max(0, Math.floor(cx)), xmax = Math.min(src.width, Math.ceil(cx + cw)), ymin = Math.max(0, Math.floor(cy)), ymax = Math.min(src.height, Math.ceil(cy + ch));
  for (let j = 0; j < h; j++) {
    const v = b.y0 + (j + 0.5) * interval;
    for (let i = 0; i < w; i++) {
      const u = b.x0 + (i + 0.5) * pitch, lx = toLocal[0] * u + toLocal[2] * v + toLocal[4], ly = toLocal[1] * u + toLocal[3] * v + toLocal[5];
      if (lx < 0 || ly < 0 || lx > o.w || ly > o.h || inMask && !inMask(lx / o.w, ly / o.h, o.w * Math.hypot(o.m[0], o.m[1]), o.h * Math.hypot(o.m[2], o.m[3]))) continue;
      const px = cx + lx * kx, py = cy + ly * ky;
      let x0 = Math.max(xmin, Math.round(px - fx)), x1 = Math.min(xmax, Math.round(px + fx)), y0 = Math.max(ymin, Math.round(py - fy)), y1 = Math.min(ymax, Math.round(py + fy));
      if (x1 <= x0) {
        x0 = Math.max(xmin, Math.min(xmax - 1, Math.floor(px)));
        x1 = x0 + 1;
      }
      if (y1 <= y0) {
        y0 = Math.max(ymin, Math.min(ymax - 1, Math.floor(py)));
        y1 = y0 + 1;
      }
      const A = sa[y1 * W + x1] - sa[y0 * W + x1] - sa[y1 * W + x0] + sa[y0 * W + x0];
      if (A <= 0) continue;
      const g = (sg[y1 * W + x1] - sg[y0 * W + x1] - sg[y1 * W + x0] + sg[y0 * W + x0]) / A, al = A / ((x1 - x0) * (y1 - y0) * 255);
      grid[j * w + i] = 255 + (lut[Math.max(0, Math.min(255, Math.round(g)))] - 255) * al;
    }
  }
  if (im.sharpen || im.edges) grid = enhance(grid, w, h, im);
  return { grid, w, h, u0: b.x0, v0: b.y0, pitch, interval, angle };
}

// src/core/toolpath.js
var Moves = class {
  constructor(cap = 4096) {
    this.n = 0;
    this.x = new Float64Array(cap);
    this.y = new Float64Array(cap);
    this.s = new Float32Array(cap);
    this.f = new Float32Array(cap);
    this.g = new Uint16Array(cap);
  }
  push(x, y, s, f, g = 0) {
    if (this.n === this.x.length) for (const k of ["x", "y", "s", "f", "g"]) {
      const a = new this[k].constructor(this.n * 2);
      a.set(this[k]);
      this[k] = a;
    }
    const i = this.n++;
    this.x[i] = x;
    this.y[i] = y;
    this.s[i] = s;
    this.f[i] = f;
    this.g[i] = g;
  }
};
var SC = 1e4;
function scanAt(T2, v) {
  if (!T2?.length) return 0;
  const t = T2.slice().sort((a, b) => a[0] - b[0]);
  if (v <= t[0][0]) return t[0][1] * v / t[0][0];
  for (let i = 1; i < t.length; i++) if (v <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (v - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
  return t.at(-1)[1];
}
function offsetKerf(lines, kerf) {
  const closed = lines.filter((l) => l.closed), open = lines.filter((l) => !l.closed);
  if (!kerf || !closed.length) return lines;
  let paths = closed.map((l) => l.pts.map((p) => ({ X: Math.round(p[0] * SC), Y: Math.round(p[1] * SC) })));
  paths = import_clipper_lib2.default.Clipper.SimplifyPolygons(paths, import_clipper_lib2.default.PolyFillType.pftEvenOdd);
  const co = new import_clipper_lib2.default.ClipperOffset(2, 0.01 * SC), sol = new import_clipper_lib2.default.Paths();
  co.AddPaths(paths, import_clipper_lib2.default.JoinType.jtRound, import_clipper_lib2.default.EndType.etClosedPolygon);
  co.Execute(sol, kerf / 2 * SC);
  return [...sol.map((p) => ({ closed: true, pts: p.map((q) => [q.X / SC, q.Y / SC]) })), ...open];
}
function hatch(lines, angle, interval) {
  const R = rotate(-angle), rows = /* @__PURE__ */ new Map();
  for (const l of lines) {
    if (!l.closed) continue;
    const P2 = l.pts.map((p) => apply(R, p[0], p[1]));
    for (let i = 0; i < P2.length; i++) {
      let a = P2[i], b = P2[(i + 1) % P2.length];
      if (a[1] === b[1]) continue;
      if (a[1] > b[1]) [a, b] = [b, a];
      for (let k = Math.ceil(a[1] / interval - 0.5); (k + 0.5) * interval < b[1]; k++) {
        const v = (k + 0.5) * interval;
        if (v < a[1]) continue;
        const u = a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]);
        let r = rows.get(k);
        if (!r) rows.set(k, r = []);
        r.push(u);
      }
    }
  }
  const out = [];
  for (const k of [...rows.keys()].sort((a, b) => a - b)) {
    const u = rows.get(k).sort((a, b) => a - b), spans = [];
    for (let i = 0; i + 1 < u.length; i += 2) if (u[i + 1] - u[i] > 5e-3) {
      const p = spans[spans.length - 1];
      if (p && u[i] - p[1] < 5e-3) p[1] = u[i + 1];
      else spans.push([u[i], u[i + 1], 1]);
    }
    if (spans.length) out.push({ v: (k + 0.5) * interval, spans });
  }
  return out;
}
function rasterRows(r, bits) {
  const out = [];
  for (let j = 0; j < r.h; j++) {
    const spans = [];
    let i = 0;
    while (i < r.w) {
      const v = bits[j * r.w + i];
      if (!v) {
        i++;
        continue;
      }
      let e = i + 1;
      while (e < r.w && bits[j * r.w + e] === v) e++;
      spans.push([r.u0 + i * r.pitch, r.u0 + e * r.pitch, v / 255]);
      i = e;
    }
    if (spans.length) out.push({ v: r.v0 + (j + 0.5) * r.interval, spans });
  }
  return out;
}
function clipRun(ax, ay, dx, dy, len, area) {
  if (!area) return len;
  let t = len;
  if (dx > 1e-9) t = Math.min(t, (area.x1 - ax) / dx);
  if (dx < -1e-9) t = Math.min(t, (area.x0 - ax) / dx);
  if (dy > 1e-9) t = Math.min(t, (area.y1 - ay) / dy);
  if (dy < -1e-9) t = Math.min(t, (area.y0 - ay) / dy);
  return Math.max(0, t);
}
function emitRows(rows, angle, L, ctx, pow) {
  const c = rotate(angle), ux = c[0], uy = c[1];
  let fwd = true;
  const at = (u, v) => apply(c, u, v), gapMax = Math.max(10, L.overscan * 3);
  for (const row of rows) {
    const parts = [];
    let cur = null;
    for (const s of row.spans) {
      if (cur && s[0] - cur[cur.length - 1][1] <= gapMax) cur.push(s);
      else parts.push(cur = [s]);
    }
    if (!fwd) parts.reverse();
    for (const part of parts) {
      const d = fwd ? 1 : -1, q = L.bidirectional && ctx.scan ? -d * ctx.scan / 2 : 0, S = (fwd ? part : part.slice().reverse().map((s) => [s[1], s[0], s[2]])).map((s) => q ? [s[0] + q, s[1] + q, s[2]] : s);
      const [ax, ay] = at(S[0][0], row.v), [bx2, by] = at(S[S.length - 1][1], row.v);
      const o0 = clipRun(ax, ay, -d * ux, -d * uy, L.overscan, ctx.area), o1 = clipRun(bx2, by, d * ux, d * uy, L.overscan, ctx.area);
      if (o0 < L.overscan - 1e-6 || o1 < L.overscan - 1e-6) ctx.clipped = true;
      ctx.rapid(...at(S[0][0] - d * o0, row.v));
      if (o0 > 0) ctx.feed(ax, ay, 0);
      let p = S[0][0];
      for (const s of S) {
        if (Math.abs(s[0] - p) > 1e-6) ctx.feed(...at(s[0], row.v), 0);
        ctx.feed(...at(s[1], row.v), pow(s[2]));
        p = s[1];
      }
      if (o1 > 0) ctx.feed(...at(p + d * o1, row.v), 0);
    }
    if (L.bidirectional) fwd = !fwd;
  }
}
function rampa(lines, angle, interval, ramp) {
  const K2 = Math.max(2, Math.min(10, Math.ceil(ramp / 0.15))), P2 = lines.filter((l) => l.closed).map((l) => l.pts), rows = /* @__PURE__ */ new Map();
  for (let j = 0; j <= K2; j++) for (const r of hatch(j ? offset(P2, -ramp * j / K2).map((pts) => ({ pts, closed: true })) : lines, angle, interval)) {
    const k = Math.round(r.v / interval * 2);
    let e = rows.get(k);
    if (!e) rows.set(k, e = { v: r.v, ev: [] });
    for (const s of r.spans) e.ev.push([s[0], 1], [s[1], -1]);
  }
  return [...rows.values()].sort((a, b) => a.v - b.v).map(({ v, ev }) => {
    ev.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const spans = [];
    let d = 0, p = null;
    for (const [u, x] of ev) {
      if (d > 0 && u - p > 1e-4) spans.push([p, u, Math.min(1, d / (K2 + 1))]);
      d += x;
      p = u;
    }
    return { v, spans };
  });
}
function copyOffsets(p, box2) {
  const c = p.copies || { nx: 1, ny: 1, gapX: 0, gapY: 0 }, w = box2.x1 - box2.x0, h = box2.y1 - box2.y0, r = [];
  for (let j = 0; j < c.ny; j++) for (let i = 0; i < c.nx; i++) r.push([i * (w + c.gapX), j * (h + c.gapY)]);
  return r;
}
function workBox(p) {
  const on2 = new Set(p.layers.filter((l) => l.enabled).map((l) => l.id));
  let b = emptyBox();
  for (const o of p.objects) if (on2.has(o.layerId)) {
    const q = objectBox(o);
    if (!isEmpty(q)) b = union(b, q);
  }
  return b;
}
function jobBox(p) {
  const b = workBox(p);
  if (isEmpty(b)) return b;
  return copyOffsets(p, b).reduce((r, [dx, dy]) => union(r, { x0: b.x0 + dx, y0: b.y0 + dy, x1: b.x1 + dx, y1: b.y1 + dy }), emptyBox());
}
function buildToolpath(p, { H, images: images2 = /* @__PURE__ */ new Map(), shift = [0, 0], area = null, maxFeed = 1e4, maxMoves = 6e6, scan = [], est = {}, modulo = null, rotK = 1 } = {}) {
  let M = new Moves();
  const notes = [], groups = [], box2 = workBox(p);
  if (isEmpty(box2)) return { moves: M, groups, notes: ["Non c\u2019\xE8 nulla da lavorare: aggiungi un oggetto a un livello attivo."], box: box2, clipped: false };
  let gid = 0, F2 = 0, clippedAny = false, saved = 0;
  const base = H - jobBox(p).y1 + shift[1];
  const X = (x) => x + shift[0], Y = rotK === 1 ? (y) => H - y + shift[1] : (y) => base + (H - y + shift[1] - base) * rotK, invY = (Y2) => rotK === 1 ? Y2 : base + (Y2 - base) / rotK;
  const A = area && { x0: area.x0 - shift[0], x1: area.x1 - shift[0], y0: area.y0 + shift[1], y1: area.y1 + shift[1] };
  const ctx = {
    area: A,
    clipped: false,
    scan: 0,
    rapid: (x, y) => {
      if (ctx.scan && A) {
        x = Math.max(A.x0, Math.min(A.x1, x));
        y = Math.max(A.y0, Math.min(A.y1, y));
      }
      M.push(X(x), Y(y), 0, 0, gid);
    },
    feed: (x, y, s) => {
      if (ctx.scan && A) {
        x = Math.max(A.x0, Math.min(A.x1, x));
        y = Math.max(A.y0, Math.min(A.y1, y));
      }
      M.push(X(x), Y(y), s, F2, gid);
      if (M.n > maxMoves) throw new Error("Il lavoro \xE8 troppo complesso: aumenta la distanza tra le linee o riduci le copie.");
    }
  };
  const migliore = (modi) => {
    if (modi.length < 2) return modi[0]();
    const main = M, from = main.n ? [main.x[main.n - 1], main.y[main.n - 1]] : [0, 0];
    let best = null;
    for (const f of modi) {
      M = new Moves();
      const c = ctx.clipped;
      ctx.clipped = false;
      f();
      const t = estimate(M, { ...est, from }).total;
      if (!best || t < best.t) best = { t, M, c: ctx.clipped || c };
      ctx.clipped = c;
    }
    const B = best.M;
    M = main;
    ctx.clipped = best.c;
    for (let i = 0; i < B.n; i++) M.push(B.x[i], B.y[i], B.s[i], B.f[i], B.g[i]);
  };
  for (const [ox, oy] of copyOffsets(p, box2)) for (const L0 of p.layers) {
    if (!L0.enabled || modulo !== null && (L0.modulo || p.moduleW) !== modulo) continue;
    const byKey = /* @__PURE__ */ new Map();
    for (const o of p.objects) if (o.layerId === L0.id) {
      const k = o.override ? JSON.stringify(o.override) : "";
      if (!byKey.has(k)) byKey.set(k, []);
      byKey.get(k).push(o);
    }
    for (const list of byKey.values()) {
      const L = { ...L0, ...list[0].override || {} }, T2 = translate(ox, oy);
      const objs = ox || oy ? list.map((o) => ({ ...o, m: mul(T2, o.m) })) : list;
      const ops = [L, ...L.mode === "immagine" ? [] : (L0.extra || []).map((e) => ({ ...L, ...e, outline: false, constant: false, extraOp: true }))];
      for (const L2 of ops) {
        F2 = L2.speed;
        const pw = L2.power / 100, mn = Math.min(L2.minPower, L2.power) / 100;
        ctx.scan = scanAt(scan, L2.speed);
        gid = groups.length;
        groups.push({ op: ops.indexOf(L2), layerId: L0.id, name: L2.extraOp ? `${L0.name} (${ops.indexOf(L2) + 1}\xAA)` : L0.name, mode: L2.mode, speed: L2.speed, power: L2.power, passes: L2.passes, m3: L2.mode === "taglio" && !!L2.constant, aria: !!L0.aria, modulo: L0.modulo || p.moduleW });
        const imgs = objs.filter((o) => o.type === "image"), vec = objs.filter((o) => o.type !== "image" && o.type !== "gcode");
        if (!L2.extraOp) {
          for (const o of objs) if (o.type === "gcode") {
            const d = unpackMoves(o.data), first = M.n;
            let top = 0;
            for (let i = 0; i < d.length; i += 4) {
              const [x, y] = apply(o.m, d[i], d[i + 1]);
              if (d[i + 3] === 0) {
                if (i + 4 < d.length) ctx.rapid(x, y);
              } else {
                F2 = Math.min(d[i + 3], maxFeed);
                top = Math.max(top, F2);
                if (M.n === first) ctx.rapid(x, y);
                else ctx.feed(x, y, d[i + 2]);
              }
            }
            const g = groups[gid];
            g.gcode = true;
            g.speed = top;
            g.power = 100 * d.reduce((a, v, k) => k % 4 === 2 && v > a ? v : a, 0);
            g.passes = 1;
            F2 = L2.speed;
          }
        }
        if (objs.every((o) => o.type === "gcode")) {
          if (L2.extraOp) groups.pop();
          continue;
        }
        if (L2.mode === "immagine") {
          if (vec.length) notes.push(`\u201C${L0.name}\u201D: ${vec.length} oggetti vettoriali ignorati, perch\xE9 il livello \xE8 in modalit\xE0 Immagine.`);
          for (const o of imgs) {
            const src = images2.get(o.src);
            if (!src) {
              notes.push("Un\u2019immagine non \xE8 ancora pronta.");
              continue;
            }
            for (let k = 0; k < L2.passes; k++) for (const a of L2.crossHatch ? [L2.angle, L2.angle + 90] : [L2.angle]) {
              const r = rasterize(src, o, { angle: a, interval: L2.interval }), im = o.img || {}, bits = dither(r.grid, r.w, r.h, L2.dither, im.threshold ?? 128);
              if (L2.dither === "rilievo") {
                const lim = 255 * (k + 0.5) / L2.passes;
                for (let i = 0; i < bits.length; i++) bits[i] = bits[i] > lim ? 255 : 0;
              }
              emitRows(rasterRows(r, bits), a, L2, ctx, L2.dither === "grigi" ? (v) => mn + (pw - mn) * v : () => pw);
            }
          }
          continue;
        }
        if (imgs.length) notes.push(`\u201C${L0.name}\u201D: ${imgs.length} immagini ignorate, perch\xE9 il livello non \xE8 in modalit\xE0 Immagine.`);
        let lines = vec.flatMap((o) => objectLines(o));
        const fill = L2.mode === "riempi" || L2.mode === "concentrico";
        if (fill) {
          const open = lines.filter((l) => !l.closed).length;
          if (open) notes.push(`\u201C${L0.name}\u201D: ${open} contorni aperti non possono essere riempiti.`);
        }
        if (L2.mode === "riempi") {
          const passata = (Q) => () => {
            for (const q of Q) for (let k = 0; k < L2.passes; k++) for (const a of L2.crossHatch ? [L2.angle, L2.angle + 90] : [L2.angle]) emitRows(L2.ramp > 0 ? rampa(q, a, L2.interval, L2.ramp) : hatch(q, a, L2.interval), a, L2, ctx, (v) => L2.ramp > 0 ? mn + (pw - mn) * v : pw);
          };
          const sep = L2.fillBy === "tutto" ? [] : isole(lines);
          migliore(sep.length < 2 ? [passata([lines])] : L2.fillBy === "pezzo" ? [passata(sep)] : [passata([lines]), passata(sep)]);
        }
        if (L2.mode === "concentrico") {
          const C2 = concentrici(lines.filter((l) => l.closed).map((l) => l.pts), L2.interval), ord = orderPaths(C2, false, [M.n ? M.x[M.n - 1] - shift[0] : 0, M.n ? H - (invY(M.y[M.n - 1]) - shift[1]) : H]);
          for (let k = 0; k < L2.passes; k++) for (const pts of ord) {
            ctx.rapid(pts[0][0], pts[0][1]);
            for (let i = 1; i < pts.length; i++) ctx.feed(pts[i][0], pts[i][1], pw);
          }
        }
        if (!fill || L2.outline) {
          if (L2.mode === "taglio" && L2.kerf) lines = offsetKerf(lines, L2.kerf);
          const from = M.n ? [M.x[M.n - 1] - shift[0], H - (invY(M.y[M.n - 1]) - shift[1])] : [0, H], cut = L2.mode === "taglio";
          let ord = orderPaths(lines, L2.innerFirst !== false, from, { perPiece: L2.perPiece !== false });
          if (L2.noDup !== false) {
            const r = togliDoppi(ord);
            if (r.saved > 0.5) {
              ord = r.paths;
              saved += r.saved;
            }
          }
          if (cut && L2.leadIn > 0) {
            let no = 0;
            ord = ord.map((q) => {
              const r = ingresso(q, L2.leadIn, { others: ord, area: A });
              if (q.closed && !r.lead) no++;
              return r;
            });
            if (no) notes.push(`\u201C${L0.name}\u201D: ${no} contorni non hanno spazio per l\u2019ingresso dallo scarto e partono dal bordo.`);
          }
          for (let k = 0; k < L2.passes; k++) for (const pts of ord) {
            const closed = pts.length > 3 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 1e-6;
            if (pts.lead) {
              ctx.rapid(...pts.lead);
              ctx.feed(pts[0][0], pts[0][1], pw);
            } else ctx.rapid(pts[0][0], pts[0][1]);
            for (const s of segments(pts, { closed, tabs: cut ? { n: L2.tabsN, w: L2.tabsW } : null, dash: L2.dashOn > 0 && L2.dashOff > 0 && !fill ? [L2.dashOn, L2.dashOff] : null, overcut: cut ? L2.overcut : 0 })) for (let i = 1; i < s.pts.length; i++) ctx.feed(s.pts[i][0], s.pts[i][1], s.on ? pw : 0);
          }
        }
        if (ctx.clipped) {
          clippedAny = true;
          ctx.clipped = false;
        }
      }
    }
  }
  if (saved > 0.5) notes.push(`Saltati ${saved.toLocaleString("it-IT", { maximumFractionDigits: 0 })} mm di linee doppie, che sarebbero state bruciate due volte.`);
  if (clippedAny) notes.push("La corsa extra ai lati (overscan) \xE8 stata accorciata per non uscire dall\u2019area.");
  return { moves: M, groups, notes: [...new Set(notes)], box: box2, clipped: clippedAny };
}
function movesBox(M) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, burn = 0;
  for (let i = 0; i < M.n; i++) {
    const x = M.x[i], y = M.y[i];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    if (M.s[i] > 0) burn++;
  }
  return { x0, y0, x1, y1, burn };
}

// src/core/tracing.js
function contours(r, level = 128, { minArea = 0.3, tol = 0.04 } = {}) {
  const W = r.w + 2, H = r.h + 2, px = r.pitch, py = r.interval, g = (x, y) => x < 1 || y < 1 || x > r.w || y > r.h ? 255 : r.grid[(y - 1) * r.w + x - 1], next = /* @__PURE__ */ new Map(), pt = /* @__PURE__ */ new Map();
  const H_ = (x, y) => (y * W + x) * 2, V_ = (x, y) => (y * W + x) * 2 + 1, at = (id) => {
    let p = pt.get(id);
    if (p) return p;
    const v = id & 1, k = id >> 1, x = k % W, y = (k - x) / W, a = g(x, y), b = v ? g(x, y + 1) : g(x + 1, y), t = a === b ? 0.5 : Math.max(1e-3, Math.min(0.999, (level - a) / (b - a)));
    p = v ? [(x - 0.5) * px, (y + t - 0.5) * py] : [(x + t - 0.5) * px, (y - 0.5) * py];
    pt.set(id, p);
    return p;
  };
  const link = (a, b) => {
    let l = next.get(a);
    if (l) l.push(b);
    else next.set(a, [b]);
  };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const a = g(x, y) < level, b = g(x + 1, y) < level, c = g(x + 1, y + 1) < level, d = g(x, y + 1) < level, k = a * 8 + b * 4 + c * 2 + d * 1;
    if (!k || k === 15) continue;
    const N = H_(x, y), S = H_(x, y + 1), O = V_(x, y), E = V_(x + 1, y);
    switch (k) {
      case 8:
        link(N, O);
        break;
      case 4:
        link(E, N);
        break;
      case 2:
        link(S, E);
        break;
      case 1:
        link(O, S);
        break;
      case 12:
        link(E, O);
        break;
      case 6:
        link(S, N);
        break;
      case 3:
        link(O, E);
        break;
      case 9:
        link(N, S);
        break;
      case 14:
        link(S, O);
        break;
      case 13:
        link(E, S);
        break;
      case 11:
        link(N, E);
        break;
      case 7:
        link(O, N);
        break;
      case 10:
        link(N, O);
        link(S, E);
        break;
      default:
        link(E, N);
        link(O, S);
    }
  }
  const out = [];
  for (const s of [...next.keys()]) {
    let l = next.get(s);
    if (!l?.length) continue;
    const p = [];
    let c = s;
    while (true) {
      l = next.get(c);
      if (!l?.length) break;
      p.push(at(c));
      c = l.pop();
      if (c === s) break;
    }
    if (p.length > 3 && Math.abs(polyArea(p)) >= minArea) out.push(simplify(p, tol, true));
  }
  return out.filter((p) => p.length > 2);
}
var sampler = (r) => {
  const ww = r.w * r.pitch, hh = r.h * r.interval;
  return { w: ww, h: hh, dark: (x, y) => {
    const i = Math.floor(x / r.pitch), j = Math.floor(y / r.interval);
    return i < 0 || j < 0 || i >= r.w || j >= r.h ? 0 : 1 - r.grid[j * r.w + i] / 255;
  } };
};
function photoArt(r, kind, { step = 1.2, wave = 0.7 } = {}) {
  const s = sampler(r), out = [], A = step * 0.46;
  if (kind === "onde") {
    let fwd = true;
    for (let y = step / 2; y + A <= s.h; y += step) {
      const p = [];
      let ph = 0;
      for (let x = 0; x <= s.w; x += 0.1) {
        const d = s.dark(x, y);
        ph += 0.1 * 2 * Math.PI / (wave * (1.8 - d));
        p.push([x, y + Math.sin(ph) * A * d]);
      }
      out.push(simplify(fwd ? p : p.reverse(), 0.015));
      fwd = !fwd;
    }
  } else if (kind === "spirale") {
    const cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) / 2 - A, p = [];
    let t = 0, ph = 0;
    while (true) {
      const q = step * t / (2 * Math.PI);
      if (q > R) break;
      const d = s.dark(cx + q * Math.cos(t), cy + q * Math.sin(t));
      ph += 0.1 * 2 * Math.PI / (wave * (1.8 - d));
      const e = q + Math.sin(ph) * A * d;
      p.push([cx + e * Math.cos(t), cy + e * Math.sin(t)]);
      t += 0.1 / Math.max(0.3, q);
    }
    out.push(simplify(p, 0.015));
  } else if (kind === "cerchi") {
    let o = 0;
    for (let y = step / 2; y < s.h; y += step * 0.866, o ^= 1) for (let x = step / 2 + (o ? step / 2 : 0); x < s.w; x += step) {
      const q = Math.sqrt(s.dark(x, y)) * step * 0.48;
      if (q < 0.12) continue;
      const n = Math.max(8, Math.ceil(q * 16));
      out.push(Array.from({ length: n + 1 }, (_, i) => [x + q * Math.cos(2 * Math.PI * i / n), y + q * Math.sin(2 * Math.PI * i / n)]));
    }
  } else for (const [ang, lim] of [[45, 0.2], [-45, 0.45], [0, 0.68], [90, 0.86]]) {
    const a = ang * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), D = Math.hypot(s.w, s.h) / 2, cx = s.w / 2, cy = s.h / 2;
    let k = 0;
    for (let v = -D; v <= D; v += step * 0.75, k++) {
      let run = null;
      const row = [];
      for (let u = -D; u <= D; u += 0.15) {
        const x = cx + u * c - v * q, y = cy + u * q + v * c;
        if (x >= 0 && y >= 0 && x <= s.w && y <= s.h && s.dark(x, y) > lim) (run ||= []).push([x, y]);
        else if (run) {
          if (run.length > 3) row.push([run[0], run.at(-1)]);
          run = null;
        }
      }
      if (run?.length > 3) row.push([run[0], run.at(-1)]);
      out.push(...k & 1 ? row.map((z) => z.reverse()).reverse() : row);
    }
  }
  return out;
}

// src/core/nest-forme.js
function mask(polys, res) {
  const b = box(polys), w = Math.max(1, Math.ceil((b.x1 - b.x0) / res - 1e-6)), h = Math.max(1, Math.ceil((b.y1 - b.y0) / res - 1e-6)), m = new Uint8Array(w * h), P2 = move(polys, -b.x0, -b.y0), cx = (v) => Math.max(0, Math.min(w - 1, Math.floor(v / res))), cy = (v) => Math.max(0, Math.min(h - 1, Math.floor(v / res)));
  for (let j = 0; j < h; j++) {
    const y = (j + 0.5) * res, xs = [];
    for (const p of P2) for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const a = p[i], c = p[k];
      if (a[1] > y !== c[1] > y) xs.push(a[0] + (y - a[1]) * (c[0] - a[0]) / (c[1] - a[1]));
    }
    xs.sort((a, c) => a - c);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = cx(xs[i]); x <= cx(xs[i + 1]); x++) m[j * w + x] = 1;
  }
  for (const p of P2) for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
    const a = p[k], c = p[i], n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / res * 4));
    for (let t = 0; t <= n; t++) m[cy(a[1] + (c[1] - a[1]) * t / n) * w + cx(a[0] + (c[0] - a[0]) * t / n)] = 1;
  }
  const runs = [];
  for (let j = 0; j < h; j++) {
    let s = -1;
    for (let x = 0; x <= w; x++) {
      const v = x < w && m[j * w + x];
      if (v && s < 0) s = x;
      else if (!v && s >= 0) {
        runs.push([j, s, x - 1]);
        s = -1;
      }
    }
  }
  return { w, h, runs, b };
}
function nestShapes(units, W, H, { gap = 2, margin = 1, res = 0.5, angles = [0, 90, 180, 270] } = {}) {
  const gw = Math.floor((W - 2 * margin + gap) / res), gh = Math.floor((H - 2 * margin + gap) / res), occ = new Int32Array((gw + 1) * gh), used = new Uint8Array(gw * gh), placed = [], left = [], S = gw + 1;
  const items = units.map((u) => ({ ...u, out: outerOnly(u.polys) })).map((u) => ({ ...u, area: u.out.reduce((s, p) => s + Math.abs(polyArea(p)), 0) })).sort((a, b) => b.area - a.area);
  const sums = () => {
    for (let j = 0; j < gh; j++) {
      let s = 0;
      for (let x = 0; x < gw; x++) {
        s += used[j * gw + x];
        occ[j * S + x + 1] = s;
      }
    }
  };
  for (const u of items) {
    if (!u.out.length) {
      left.push(u.id);
      continue;
    }
    const grown = gap ? offset(u.out, gap / 2) : u.out;
    let best = null;
    for (const a of angles) {
      const g = mask(turn(grown, a), res);
      if (g.w > gw || g.h > gh) continue;
      search: for (let y = 0; y <= gh - g.h; y++) {
        if (best && y + g.h >= best.score) break;
        for (let x = 0; x <= gw - g.w; x++) {
          let ok = true;
          for (const [j, s, e] of g.runs) {
            const o2 = (y + j) * S + x;
            if (occ[o2 + e + 1] - occ[o2 + s]) {
              ok = false;
              break;
            }
          }
          if (ok) {
            best = { score: y + g.h, a, g, x, y };
            break search;
          }
        }
      }
    }
    if (!best) {
      left.push(u.id);
      continue;
    }
    for (const [j, s, e] of best.g.runs) for (let x = s; x <= e; x++) used[(best.y + j) * gw + best.x + x] = 1;
    sums();
    const o = margin - gap / 2;
    placed.push({ id: u.id, angle: best.a, dx: o + best.x * res - best.g.b.x0, dy: o + best.y * res - best.g.b.y0 });
  }
  return { placed, left };
}

// src/core/foto-piano.js
function omografia(q, w, h) {
  const S = [[0, 0], [w, 0], [w, h], [0, h]], A = [];
  S.forEach(([x, y], i) => {
    const [u, v] = q[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  });
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-9) throw new Error("I quattro punti non formano un quadrilatero valido.");
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) if (r !== c) {
      const k = A[r][c] / A[c][c];
      for (let j = c; j < 9; j++) A[r][j] -= k * A[c][j];
    }
  }
  const H = A.map((r, i) => r[8] / r[i]);
  return (x, y) => {
    const z = H[6] * x + H[7] * y + 1;
    return [(H[0] * x + H[1] * y + H[2]) / z, (H[3] * x + H[4] * y + H[5]) / z];
  };
}
function raddrizza(img, q, w, h, k) {
  const f = omografia(q, w, h), W = Math.round(w * k), H = Math.round(h * k), o = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [u, v] = f((x + 0.5) / k, (y + 0.5) / k), i = Math.floor(u), j = Math.floor(v), d = (y * W + x) * 4;
    if (i < 0 || j < 0 || i >= img.width - 1 || j >= img.height - 1) continue;
    const a = u - i, b = v - j, p = (j * img.width + i) * 4, r = p + img.width * 4;
    for (let c = 0; c < 3; c++) o[d + c] = (img.data[p + c] * (1 - a) + img.data[p + 4 + c] * a) * (1 - b) + (img.data[r + c] * (1 - a) + img.data[r + 4 + c] * a) * b;
    o[d + 3] = 255;
  }
  return { width: W, height: H, data: o };
}

// src/core/profiles.js
var P = {
  id: "sculpfun-icube-ultra",
  name: "SCULPFUN iCube Ultra",
  corto: "iCube Ultra",
  w: 150,
  h: 130,
  maxFeed: 1e4,
  baud: 115200,
  sMax: 1e3,
  origin: "in basso a sinistra",
  modules: [
    { w: 12, id: "diodo", nome: "Diodo blu 12 W", breve: "Blu 12 W", nm: 455, punto: 0.08, tipo: "Diodo 455 nm" },
    { w: 1.2, id: "ir", nome: "Infrarosso 1,2 W", breve: "Infrarosso 1,2 W", nm: 1064, punto: 0.03, tipo: "Infrarosso 1064 nm" }
  ],
  accel: 500,
  // mm/s², solo per la stima dei tempi; se la macchina comunica $120/$121 si usa quello
  evidence: [
    ["Due laser: diodo blu 12 W (455 nm) e infrarosso 1,2 W (1064 nm)", "doc", "Scheda prodotto SCULPFUN. I moduli si scambiano a mano: ne lavora uno alla volta"],
    ["Area versione doppia: 150 \xD7 130 o 150 \xD7 135 mm", "doc", "La guida SCULPFUN dice 130, la scheda prodotto 135. Bulino parte dal valore pi\xF9 prudente; si cambia in Impostazioni"],
    ["Area versione singola: 150 \xD7 150 mm", "doc", "Guida SCULPFUN"],
    ["Velocit\xE0 massima 10.000 mm/min", "doc", "Scheda prodotto"],
    ["Collegamento USB con chip CH340, Bluetooth con l\u2019app", "doc", "Guida SCULPFUN. Bulino usa solo l\u2019USB: il protocollo Bluetooth non \xE8 documentato"],
    ["Compatibile con LightBurn e LaserGRBL", "doc", "Scheda prodotto: da qui deduciamo i comandi GRBL"],
    ["Sportello di sicurezza, chiave USB, arresto di emergenza", "terzi", "Diode Laser Wiki"],
    ["Autofocus con il comando [esp212]", "terzi", "Diode Laser Wiki. Bulino lo usa ma non \xE8 ancora provato su una macchina vera"],
    ["Altezza Z senza finecorsa", "terzi", "Diode Laser Wiki: per questo Bulino muove Z solo a passi brevi"],
    ["Rotativo RA Mini con $45=1", "terzi", "Diode Laser Wiki: va attivato prima e disattivato dopo"],
    ["Aria assistita ($44) e comandi M8/M9", "grbl", "L\u2019accessorio esiste, ma non \xE8 scritto se risponda a M8 e M9: si prova da Macchina"],
    ["Fotocamera iCAM da 5 MP", "doc", "Accessorio SCULPFUN. Bulino la usa come una normale fotocamera USB: da verificare"],
    ["Velocit\xE0 seriale 115200, potenza da 0 a 1000", "grbl", "Valori abituali: Bulino legge $30 dalla macchina e si adegua"],
    ["Potenza dinamica M4, pausa, ripresa, stop, correzioni in corsa", "grbl", "Comandi standard GRBL 1.1"],
    ["Lavori salvati nella memoria della macchina", "no", "La memoria c\u2019\xE8, ma il modo di scriverci non \xE8 documentato"]
  ]
};
var PROFILES = { [P.id]: P };
var DEFAULT_PROFILE = P.id;
var ALTEZZE = [[130, "130 mm: versione doppia, valore prudente"], [135, "135 mm: versione doppia, come da scheda prodotto"], [150, "150 mm: versione con il solo diodo"]];
var setAltezza = (h) => {
  P.h = ALTEZZE.some((a) => a[0] === +h) ? +h : 130;
};
var getProfile = () => P;

// src/core/camera.js
function griglia(W = 150, H = getProfile().h, passo = 20, margine = 15) {
  const asse = (L) => {
    const n = Math.floor((L - 2 * margine) / passo + 1e-6) + 1, o = (L - (n - 1) * passo) / 2;
    return Array.from({ length: n }, (_, i) => o + i * passo);
  }, X = asse(W), Y = asse(H), p = [];
  for (const y of Y) for (const x of X) p.push([x, y]);
  return { nx: X.length, ny: Y.length, passo, punti: p, angoli: [0, X.length - 1, p.length - 1, p.length - X.length] };
}
function proietta(p, x, y) {
  const X = x / 75 - 1, Y = y / 75 - 1, z = p[6] * X + p[7] * Y + 1, u = (p[0] * X + p[1] * Y + p[2]) / z, v = (p[3] * X + p[4] * Y + p[5]) / z, r2 = u * u + v * v, k = (1 + p[8] * r2 + p[9] * r2 * r2) / (1 + p[10] * r2);
  return [u * k + p[11], v * k + p[12]];
}
function risolvi(A, b) {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let m = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    if (Math.abs(A[m][c]) < 1e-14) return null;
    [A[c], A[m]] = [A[m], A[c]];
    [b[c], b[m]] = [b[m], b[c]];
    for (let r = c + 1; r < n; r++) {
      const k = A[r][c] / A[c][c];
      for (let j = c; j < n; j++) A[r][j] -= k * A[c][j];
      b[r] -= k * b[c];
    }
  }
  for (let c = n - 1; c >= 0; c--) {
    for (let j = c + 1; j < n; j++) b[c] -= A[c][j] * b[j];
    b[c] /= A[c][c];
  }
  return b;
}
function adatta(p0, coppie, liberi) {
  let p = p0.slice();
  const err = (q) => {
    const e2 = [];
    for (const [[x, y], [u, v]] of coppie) {
      const [a, b] = proietta(q, x, y);
      e2.push(a - u, b - v);
    }
    return e2;
  }, costo = (e2) => e2.reduce((s, v) => s + v * v, 0);
  let e = err(p), c = costo(e), lam = 1e-3;
  for (let it = 0; it < 80; it++) {
    const J = liberi.map((i) => {
      const q = p.slice(), h = 1e-6;
      q[i] += h;
      const f = err(q);
      return f.map((v, k) => (v - e[k]) / h);
    }), n = liberi.length, A = Array.from({ length: n }, () => new Array(n).fill(0)), g = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = i; j < n; j++) {
        let s = 0;
        for (let k = 0; k < e.length; k++) s += J[i][k] * J[j][k];
        A[i][j] = A[j][i] = s;
      }
      for (let k = 0; k < e.length; k++) g[i] -= J[i][k] * e[k];
    }
    let ok = false;
    for (let t = 0; t < 12; t++) {
      const M = A.map((r, i) => r.map((v, j) => i === j ? v * (1 + lam) + 1e-12 : v)), d = risolvi(M, g.slice());
      if (d && d.every(isFinite)) {
        const q = p.slice();
        liberi.forEach((i, k) => {
          q[i] += d[k];
        });
        const f = err(q), cc = costo(f);
        if (cc < c) {
          ok = c - cc > 1e-14;
          p = q;
          e = f;
          c = cc;
          lam = Math.max(1e-9, lam / 5);
          break;
        }
      }
      lam *= 4;
    }
    if (!ok) break;
  }
  return { p, rms: Math.sqrt(c / coppie.length) };
}
var TUTTI = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
var PIANO = [0, 1, 2, 3, 4, 5, 6, 7];
var grigio = (im) => {
  const g = new Float32Array(im.width * im.height), d = im.data;
  for (let i = 0; i < g.length; i++) g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  return g;
};
function macchie(g, w, h) {
  const I2 = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let s = 0;
    for (let x = 0; x < w; x++) {
      s += g[y * w + x];
      I2[(y + 1) * (w + 1) + x + 1] = I2[y * (w + 1) + x + 1] + s;
    }
  }
  const R = Math.round(Math.max(w, h) / 22), b = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1), m = (I2[y1 * (w + 1) + x1] - I2[y0 * (w + 1) + x1] - I2[y1 * (w + 1) + x0] + I2[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    if (g[y * w + x] < m * 0.82 - 4) b[y * w + x] = 1;
  }
  const out = [], st = [];
  for (let i = 0; i < b.length; i++) {
    if (b[i] !== 1) continue;
    b[i] = 2;
    st.push(i);
    let n = 0, sx = 0, sy = 0, sw = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, xx = 0, yy = 0, xy = 0;
    while (st.length) {
      const j = st.pop(), x = j % w, y = (j - x) / w, q = 255 - g[j];
      n++;
      sx += x * q;
      sy += y * q;
      sw += q;
      xx += x * x;
      yy += y * y;
      xy += x * y;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, y > 0 ? j - w : -1, y < h - 1 ? j + w : -1]) if (k >= 0 && b[k] === 1) {
        b[k] = 2;
        st.push(k);
      }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    if (n < 12 || Math.max(bw, bh) > w / 9 || x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) continue;
    const f = n / (bw * bh);
    if (f < 0.55 || f > 0.95 || Math.max(bw, bh) / Math.min(bw, bh) > 2.6) continue;
    out.push({ x: sx / sw + 0.5, y: sy / sw + 0.5, n, d: Math.sqrt(4 * n / Math.PI) });
  }
  return out;
}
function calibra(im, ang, G = griglia(), H = getProfile().h) {
  const w = im.width, h = im.height, S = Math.max(w, h) / 2, nz = (q) => [(q[0] - w / 2) / S, (q[1] - h / 2) / S], B = macchie(grigio(im), w, h).map((m) => ({ ...m, q: nz([m.x, m.y]) }));
  if (B.length < G.punti.length * 0.5) throw new Error("Vedo troppo pochi punti: servono luce uniforme e punti ben scuri su fondo chiaro.");
  const lato = (Math.hypot(ang[1][0] - ang[0][0], ang[1][1] - ang[0][1]) / (G.nx - 1) + Math.hypot(ang[3][0] - ang[0][0], ang[3][1] - ang[0][1]) / (G.ny - 1)) / 2 / S, vicina = (q, lim, usate2) => {
    let b = null, d = lim;
    for (const m of B) if (!usate2?.has(m)) {
      const e2 = Math.hypot(m.q[0] - q[0], m.q[1] - q[1]);
      if (e2 < d) {
        d = e2;
        b = m;
      }
    }
    return b;
  };
  const map = /* @__PURE__ */ new Map(), usate = /* @__PURE__ */ new Set(), lega = (i, m) => {
    map.set(i, m);
    usate.add(m);
  };
  G.angoli.forEach((gi, k) => {
    const m = vicina(nz(ang[k]), lato * 0.6, usate);
    if (!m) throw new Error(`Vicino al cerchio ${k + 1} non trovo un punto: avvicinalo al centro del punto inciso.`);
    lega(gi, m);
  });
  let p = adatta([1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0], [...map].map(([i, m]) => [G.punti[i], m.q]), PIANO).p;
  for (let giro = 0; giro < 14 && map.size < G.punti.length; giro++) {
    const cand = [];
    G.punti.forEach((g, i) => {
      if (map.has(i)) return;
      const vic = [i - 1, i + 1, i - G.nx, i + G.nx].filter((j) => map.has(j) && Math.abs(G.punti[j][0] - g[0]) + Math.abs(G.punti[j][1] - g[1]) < G.passo * 1.01);
      if (!vic.length) return;
      const at = proietta(p, ...g);
      let dx = 0, dy = 0;
      for (const j of vic) {
        const z = proietta(p, ...G.punti[j]), m2 = map.get(j).q;
        dx += m2[0] - z[0];
        dy += m2[1] - z[1];
      }
      const q = [at[0] + dx / vic.length, at[1] + dy / vic.length], m = vicina(q, lato * 0.42, usate);
      if (m) cand.push([Math.hypot(m.q[0] - q[0], m.q[1] - q[1]), i, m]);
    });
    if (!cand.length) break;
    cand.sort((a, b) => a[0] - b[0]);
    for (const [, i, m] of cand) if (!usate.has(m) && !map.has(i)) lega(i, m);
    const c2 = [...map].map(([i, m]) => [G.punti[i], m.q]);
    p = adatta(p, c2, c2.length < 10 ? [...PIANO, 8] : c2.length < 18 ? [...PIANO, 8, 9] : TUTTI).p;
  }
  let c = [...map];
  const mm = (q) => {
    const e2 = c.map(([i, m]) => {
      const a = proietta(q, ...G.punti[i]), b = proietta(q, G.punti[i][0] + 1, G.punti[i][1]), s = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return Math.hypot(a[0] - m.q[0], a[1] - m.q[1]) / s;
    });
    return e2;
  };
  let e = mm(p);
  const med = e.slice().sort((a, b) => a - b)[e.length >> 1];
  const buoni = c.filter((_, i) => e[i] < Math.max(0.4, med * 5));
  if (buoni.length < c.length && buoni.length >= 16) {
    c = buoni;
    p = adatta(p, c.map(([i, m]) => [G.punti[i], m.q]), TUTTI).p;
    e = mm(p);
  }
  if (c.length < Math.max(16, G.punti.length * 0.6)) throw new Error(`Ho riconosciuto solo ${c.length} punti su ${G.punti.length}: rifai la foto con pi\xF9 luce e controlla i quattro cerchi.`);
  const errore = Math.sqrt(e.reduce((s, v) => s + v * v, 0) / e.length);
  if (errore > 1.5) throw new Error("I punti non corrispondono alla griglia: controlla l\u2019ordine dei quattro cerchi (1 in alto a sinistra, poi in senso orario).");
  return { p, w, h, H, n: c.length, tot: G.punti.length, errore, massimo: Math.max(...e), trovati: c.map(([, m]) => [m.x, m.y]) };
}
function dallAlto(im, C2, W, H, k) {
  if (Math.abs(im.width / im.height - C2.w / C2.h) > 0.01) throw new Error("La fotocamera usa un formato diverso da quello calibrato: ripeti la calibrazione.");
  const w = Math.round(W * k), h = Math.round(H * k), o = new Uint8ClampedArray(w * h * 4), S = Math.max(im.width, im.height) / 2, cx = im.width / 2, cy = im.height / 2, D = im.data, iw = im.width, dy = C2.H - H;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [u, v] = proietta(C2.p, (x + 0.5) / k, (y + 0.5) / k + dy), a = u * S + cx - 0.5, b = v * S + cy - 0.5, i = Math.floor(a), j = Math.floor(b), d = (y * w + x) * 4;
    if (i < 0 || j < 0 || i >= iw - 1 || j >= im.height - 1) continue;
    const s = a - i, t = b - j, q = (j * iw + i) * 4, r = q + iw * 4;
    for (let c = 0; c < 3; c++) o[d + c] = (D[q + c] * (1 - s) + D[q + 4 + c] * s) * (1 - t) + (D[r + c] * (1 - s) + D[r + 4 + c] * s) * t;
    o[d + 3] = 255;
  }
  return { width: w, height: h, data: o };
}
function trovaOggetto(im) {
  const f = Math.max(1, Math.floor(Math.max(im.width, im.height) / 500)), w = Math.floor(im.width / f), h = Math.floor(im.height / f), px = new Float32Array(w * h * 3);
  for (let y2 = 0; y2 < h; y2++) for (let x2 = 0; x2 < w; x2++) {
    let r = 0, g = 0, b = 0;
    for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) {
      const q = ((y2 * f + j) * im.width + x2 * f + i) * 4;
      r += im.data[q];
      g += im.data[q + 1];
      b += im.data[q + 2];
    }
    const n = f * f, k = (y2 * w + x2) * 3;
    px[k] = r / n;
    px[k + 1] = g / n;
    px[k + 2] = b / n;
  }
  const bordo = [[], [], []], m = Math.max(2, Math.round(Math.min(w, h) * 0.03));
  for (let y2 = 0; y2 < h; y2++) for (let x2 = 0; x2 < w; x2++) if (x2 < m || y2 < m || x2 >= w - m || y2 >= h - m) for (let c = 0; c < 3; c++) bordo[c].push(px[(y2 * w + x2) * 3 + c]);
  const bg = bordo.map((v2) => v2.sort((a, b) => a - b)[v2.length >> 1]);
  const D = new Uint8Array(w * h), H = new Float64Array(256);
  for (let i = 0; i < D.length; i++) {
    D[i] = Math.min(255, Math.hypot(px[i * 3] - bg[0], px[i * 3 + 1] - bg[1], px[i * 3 + 2] - bg[2]));
    H[D[i]]++;
  }
  let tot = 0, best = 0, T2 = 30, wB = 0, sB = 0;
  for (let i = 0; i < 256; i++) tot += i * H[i];
  for (let t = 0; t < 256; t++) {
    wB += H[t];
    if (!wB) continue;
    const wF = D.length - wB;
    if (!wF) break;
    sB += t * H[t];
    const v2 = wB * wF * (sB / wB - (tot - sB) / wF) ** 2;
    if (v2 > best) {
      best = v2;
      T2 = t;
    }
  }
  T2 = Math.max(18, T2);
  const vis = new Uint8Array(w * h), st = [];
  let G = null;
  for (let i = 0; i < D.length; i++) {
    if (vis[i] || D[i] <= T2) continue;
    const P3 = [];
    vis[i] = 1;
    st.push(i);
    while (st.length) {
      const j = st.pop(), x2 = j % w;
      P3.push(j);
      for (const k of [x2 > 0 ? j - 1 : -1, x2 < w - 1 ? j + 1 : -1, j - w, j + w]) if (k >= 0 && k < D.length && !vis[k] && D[k] > T2) {
        vis[k] = 1;
        st.push(k);
      }
    }
    if (!G || P3.length > G.length) G = P3;
  }
  if (!G || G.length < w * h * 4e-3) throw new Error("Non trovo un oggetto che si stacchi dallo sfondo: appoggialo su un fondo di colore diverso.");
  if (G.length > w * h * 0.9) throw new Error("L\u2019oggetto copre quasi tutto il piano: non riesco a distinguerlo dallo sfondo.");
  const P2 = G.map((j) => [j % w, Math.floor(j / w)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), mez = (l2) => {
    const s = [];
    for (const q of l2) {
      while (s.length > 1 && cr(s.at(-2), s.at(-1), q) <= 0) s.pop();
      s.push(q);
    }
    s.pop();
    return s;
  }, hull = [...mez(P2), ...mez(P2.slice().reverse())];
  let R = null;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length], t = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(t), s = Math.sin(t);
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const [x2, y2] of hull) {
      const u2 = x2 * c + y2 * s, v2 = -x2 * s + y2 * c;
      if (u2 < u0) u0 = u2;
      if (u2 > u1) u1 = u2;
      if (v2 < v0) v0 = v2;
      if (v2 > v1) v1 = v2;
    }
    const A = (u1 - u0) * (v1 - v0);
    if (!R || A < R.A - 1e-6) R = { A, t, u0, u1, v0, v1, c, s };
  }
  let L = R.u1 - R.u0 + 1, l = R.v1 - R.v0 + 1, ang = R.t * 180 / Math.PI;
  const u = (R.u0 + R.u1) / 2, v = (R.v0 + R.v1) / 2, x = u * R.c - v * R.s, y = u * R.s + v * R.c;
  while (ang > 45) {
    ang -= 90;
    [L, l] = [l, L];
  }
  while (ang <= -45) {
    ang += 90;
    [L, l] = [l, L];
  }
  const area = G.length, tondo = Math.abs(L / l - 1) < 0.08 && area / (L * l) > 0.7 && area / (L * l) < 0.86;
  return { x: (x + 0.5) * f, y: (y + 0.5) * f, w: L * f, h: l * f, angolo: tondo ? 0 : ang, tondo };
}

// src/renderer/worker.js
var images = /* @__PURE__ */ new Map();
var last = null;
var lastG = [];
var on = {
  source: ({ key, image }) => {
    images.set(key, prepareSource(image));
  },
  build: ({ project, opts }) => {
    const r = buildToolpath(project, { ...opts, images }), e = estimate(r.moves, opts.est || {}), M = r.moves, n = M.n;
    last = r.moves;
    lastG = r.groups;
    const out = { n, x: M.x.slice(0, n), y: M.y.slice(0, n), s: M.s.slice(0, n), f: M.f.slice(0, n), g: M.g.slice(0, n), t: e.t };
    return [{ ...out, groups: r.groups, notes: r.notes, clipped: r.clipped, box: movesBox(M), total: e.total, serialLimited: e.serialLimited }, [out.x.buffer, out.y.buffer, out.s.buffer, out.f.buffer, out.g.buffer, out.t.buffer]];
  },
  gcode: ({ sMax, returnTo, verify, resume = null }) => {
    if (!last) throw new Error("Nessun percorso calcolato.");
    const m3 = new Set(lastG.flatMap((g, i) => g.m3 ? [i] : [])), aria = new Set(lastG.flatMap((g, i) => g.aria ? [i] : [])), hash = fingerprint(last);
    let M = last, part = 0;
    if (resume) {
      if (resume.hash !== hash) throw new Error("Il progetto o la posizione sono cambiati: la ripresa non \xE8 possibile. Rimetti tutto com\u2019era con Annulla, oppure riparti da capo.");
      const map = new Int32Array(last.n);
      toGcode(last, { sMax, m3, aria, map });
      M = resumeFrom(last, map, resume.line);
      part = M.start / last.n;
    }
    const l = toGcode(M, { sMax, returnTo, m3, aria }), v = verifyGcode(l, { ...verify, sMax, allowM3: m3.size > 0, allowAir: aria.size > 0 });
    return [{ text: l.join("\n"), verify: v, hash, part, m3: m3.size > 0, aria: aria.size > 0 }];
  },
  levels: ({ key }) => [autoLevels(images.get(key))],
  trace: ({ o, level, minArea, tol }) => {
    const r = gridOf(o, 25e5), p = contours(r, level, { minArea, tol });
    return [{ d: dOf(p), n: p.length, w: r.w * r.pitch, h: r.h * r.interval }];
  },
  art: ({ o, kind, step, wave }) => {
    const r = gridOf(o, 12e5), p = photoArt(r, kind, { step, wave });
    return [{ d: dOf(p, false), n: p.length, w: r.w * r.pitch, h: r.h * r.interval }];
  },
  nest: ({ units, w, h, opts }) => [nestShapes(units, w, h, opts)],
  rectify: ({ image, q, w, h, k }) => {
    const r = raddrizza(image, q, w, h, k);
    return [r, [r.data.buffer]];
  },
  altezza: ({ h }) => {
    setAltezza(h);
    return [];
  },
  "calibra-camera": ({ image, ang }) => [calibra(image, ang)],
  "dall-alto": ({ image, C: C2, W, H, k }) => {
    const r = dallAlto(image, C2, W, H, k);
    return [r, [r.data.buffer]];
  },
  "trova-oggetto": ({ image }) => [trovaOggetto(image)],
  prep: ({ o, interval, method }) => {
    const src = images.get(o.src), m = [o.sx, 0, 0, o.sy, 0, 0], r = rasterize(src, { ...o, m }, { interval, maxCells: 9e6 }), b = dither(r.grid, r.w, r.h, method, o.img?.threshold ?? 128), px = new Uint8ClampedArray(r.w * r.h * 4);
    for (let i = 0; i < b.length; i++) px[i * 4 + 3] = b[i];
    return [{ w: r.w, h: r.h, px }, [px.buffer]];
  }
};
function gridOf(o, cells) {
  const W = o.w * o.sx, H = o.h * o.sy, s = Math.max(0.08, Math.sqrt(W * H / cells));
  return rasterize(images.get(o.src), { ...o, m: [o.sx, 0, 0, o.sy, 0, 0] }, { interval: s });
}
self.onmessage = ({ data }) => {
  try {
    const [v, t] = on[data.type](data) || [];
    self.postMessage({ id: data.id, value: v }, t || []);
  } catch (e) {
    self.postMessage({ id: data.id, error: e.message });
  }
};
