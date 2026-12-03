import { parse } from 'csv-parse/browser/esm/sync';
import { GlassCard, RevealTitle } from '../components/GlassMotion';
import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Upload,
} from 'lucide-react';
import { useKost } from '../context/KostContext';
import { BlockCode, Occupancy, Resident, Room, RoomType } from '../types';

export const ImportDataView: React.FC = () => {
  const { importInitialData, wifiZones, rooms, showToast, isSaving } = useKost();

  const [rawText, setRawText] = useState('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [isAnalyzed, setIsAnalyzed] = useState(false);

  const sampleCsv = `nomor,blok,gedung,lantai,tipe,kapasitas,penghuni,jenis_kelamin,jenis_hunian,tipe_penghuni,keterangan
01,AB,A,1,AC,2,Farhan Maulana,L,MENGHUNI,UTAMA,Mahasiswa FITK
02,AB,A,1,AC,2,Rian Hidayat,L,MENGHUNI,UTAMA,Mahasiswa FEB
03,AB,A,1,NON_AC,2,Daffa Pratama,L,MENGHUNI,UTAMA,
06,AB,B,1,AC,2,,,KOSONG,,Kamar Kosong Siap Huni
15,AB,B,2,AC,2,Genta Dirgantara,L,BARANG_SAJA,UTAMA,Sewa Simpan Buku
28,C,,NULL,NON_AC,0,,,NON_SEWA,,Kamar Satpam Pos Jaga
31,D,,1,AC,2,Aulia Rahmawati,P,MENGHUNI,UTAMA,Mahasiswi FKIK
44,D,,3,AC,2,,,KOSONG,,Kamar Kosong
46,C,,NULL,NON_AC,2,,,KOSONG,,Kamar Kosong`;

  const handleLoadSample = () => {
    setRawText(sampleCsv);
    analyzeCsv(sampleCsv);
  };

  const analyzeCsv = (content: string) => {
    setParsedRows([]);
    setWarnings([]);
    setIsAnalyzed(true);

    try {
      const rows = parse(content, { columns: (header: string[]) => header.map((value) => value.trim().toLowerCase()), skip_empty_lines: true, trim: true, bom: true }) as Record<string, string>[];
      if (!rows.length) {
        setErrors(['CSV harus memiliki header dan minimal satu baris data.']);
        return;
      }
      const issues: string[] = [];
      const seen = new Set<string>();
      const parsed = rows.map((row, index) => {
        const problem = (message: string) => issues.push('Baris ' + (index + 2) + ': ' + message);
        const nomor = /^\d{1,4}$/.test(row.nomor || '') ? String(Number(row.nomor)).padStart(2, '0') : '';
        const blok = row.blok?.toUpperCase();
        const tipe = row.tipe?.toUpperCase();
        const lantai = blok === 'C' || blok === 'PAV' ? null : Number(row.lantai);
        const isNonSewa = row.jenis_hunian === 'NON_SEWA';
        const hasResident = Boolean(row.penghuni);
        const kapasitas = Number(row.kapasitas);
        if (!nomor || seen.has(nomor)) problem('Nomor kamar tidak valid atau duplikat.');
        seen.add(nomor);
        if (!wifiZones.some((zone) => zone.block_code === blok && zone.lantai === lantai)) problem('Gedung atau lantai tidak memiliki zona WiFi.');
        if (blok === 'AB' && row.gedung !== 'A' && row.gedung !== 'B') problem('Pilih Gedung A atau B untuk blok AB.');
        if (tipe !== 'AC' && tipe !== 'NON_AC') problem('Tipe kamar harus AC atau NON_AC.');
        if (!Number.isInteger(kapasitas) || kapasitas < (isNonSewa ? 0 : 1) || kapasitas > 30) problem('Masukkan kapasitas kamar yang valid.');
        if (hasResident && (!['L', 'P'].includes(row.jenis_kelamin) || !['MENGHUNI', 'BARANG_SAJA'].includes(row.jenis_hunian) || isNonSewa)) problem('Periksa gender dan jenis hunian penghuni.');
        return { ...row, nomor, blok, tipe, lantai, kapasitas, isNonSewa, hasResident };
      });
      setErrors(issues);
      setParsedRows(parsed);
      setWarnings([]);
    } catch {
      setErrors(['Format CSV tidak valid. Periksa header, pemisah, dan tanda kutip.']);
    }
  };

  const handleApplyImport = async () => {
    if (errors.length > 0) {
      showToast('Perbaiki baris bermasalah sebelum menyimpan impor', 'error');
      return;
    }

    const newRooms: Room[] = [];
    const newResidents: Resident[] = [];
    const newOccs: Occupancy[] = [];

    parsedRows.forEach((row, idx) => {
      const isNonSewa = row.isNonSewa;
      const isBarangSaja = row.jenis_hunian === 'BARANG_SAJA';

      const zone = wifiZones.find((item) => item.block_code === row.blok && item.lantai === row.lantai);
      if (!zone) return;

      const roomObj: Room = {
        id: `rm_imp_${row.nomor}`,
        nomor: row.nomor,
        block_code: row.blok || 'AB',
        gedung: row.blok === 'AB' ? row.gedung : null,
        lantai: row.lantai,
        wifi_zone_id: zone.id,
        tipe: row.tipe as RoomType,
        kapasitas: isNonSewa ? 0 : Number(row.kapasitas) || 2,
        status_manual: isNonSewa ? 'NON_SEWA' : null,
        keterangan: row.keterangan || undefined,
        nomor_meter_listrik: undefined,
      };
      newRooms.push(roomObj);

      if (row.hasResident && !isNonSewa) {
        const resId = `res_imp_${row.nomor}`;
        const resObj: Resident = {
          id: resId,
          nama: row.penghuni,
          tipe: row.tipe_penghuni === 'PENDAMPING' ? 'PENDAMPING' : 'UTAMA',
          no_hp: row.no_hp || '',
          email: row.email || undefined,
          jenis_kelamin: row.jenis_kelamin === 'P' ? 'P' : 'L',
          keterangan: row.keterangan,
        };
        newResidents.push(resObj);

        const occObj: Occupancy = {
          id: `occ_imp_${row.nomor}`,
          room_id: roomObj.id,
          resident_id: resId,
          jenis_hunian: isBarangSaja ? 'BARANG_SAJA' : 'MENGHUNI',
          tanggal_masuk: row.tanggal_masuk || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta', dateStyle: 'short' }).format(new Date()),
          tanggal_keluar: null,
        };
        newOccs.push(occObj);
      }
    });

    await importInitialData(newRooms, newResidents, newOccs);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <RevealTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2" icon={<FileSpreadsheet className="w-6 h-6 text-emerald-700" />
          }>Impor Data Awal Kamar & Penghuni</RevealTitle>
        <p className="text-xs text-slate-500 mt-0.5">
          Muat daftar penghuni dari CSV / spreadsheet dengan pratinjau validasi kesalahan (IMP-01 s/d IMP-03)
        </p>
      </div>

      {/* CSV Input Panel */}
      <GlassCard className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Format CSV / Teks Terpisah Koma
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadSample}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              Muat Format Contoh (58 Kamar)
            </button>
          </div>
        </div>

        <textarea
          rows={7}
          value={rawText}
          onChange={(e) => {
            setRawText(e.target.value);
            if (e.target.value.trim()) {
              analyzeCsv(e.target.value);
            } else {
              setIsAnalyzed(false);
            }
          }}
          placeholder="nomor,blok,gedung,lantai,tipe,kapasitas,penghuni,jenis_kelamin,jenis_hunian,tipe_penghuni,keterangan..."
          className="w-full p-3 font-mono text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-hidden leading-relaxed"
        />

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-slate-500">
            Kolom: nomor, blok (AB/C/D/E/PAV), gedung, lantai, tipe (AC/NON_AC), kapasitas, penghuni, jenis_kelamin, jenis_hunian, tipe_penghuni, keterangan
          </span>
          <button
            onClick={() => analyzeCsv(rawText)}
            disabled={!rawText.trim()}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            Validasi & Pratinjau
          </button>
        </div>
      </GlassCard>

      {/* Validation Result & Errors */}
      {isAnalyzed && (
        <div className="space-y-4">
          {errors.length > 0 && (
            <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-rose-900 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-sm">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                Ditemukan {errors.length} Kesalahan pada Berkas Impor:
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-rose-700 pt-1">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {errors.length === 0 && (
            <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-sm">Validasi Berhasil!</p>
                  <p className="text-emerald-700">
                    {parsedRows.length} baris kamar siap diimpor ke sistem tanpa konflik.
                  </p>
                </div>
              </div>

              <button
                onClick={handleApplyImport}
                disabled={isSaving}
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold shadow-xs transition-colors self-start sm:self-auto"
              >
                Terapkan & Simpan Impor ke Database
              </button>
            </div>
          )}

          {/* Preview Table */}
          <GlassCard className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
              Pratinjau Data Impor ({parsedRows.length} Baris)
            </div>
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-bold text-[11px] sticky top-0">
                  <tr>
                    <th className="py-2.5 px-4">No</th>
                    <th className="py-2.5 px-3">Blok</th>
                    <th className="py-2.5 px-3">Lantai</th>
                    <th className="py-2.5 px-3">Tipe</th>
                    <th className="py-2.5 px-4">Penghuni</th>
                    <th className="py-2.5 px-3">Hunian</th>
                    <th className="py-2.5 px-4">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parsedRows.map((r, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-mono font-bold">{r.nomor}</td>
                      <td className="py-2.5 px-3">{r.blok} {r.gedung ? `(${r.gedung})` : ''}</td>
                      <td className="py-2.5 px-3 font-mono">{r.lantai || '-'}</td>
                      <td className="py-2.5 px-3 font-bold">{r.tipe}</td>
                      <td className="py-2.5 px-4 font-medium text-slate-900">
                        {r.penghuni || <span className="text-slate-400 italic">(Kosong)</span>}
                      </td>
                      <td className="py-2.5 px-3 text-[11px]">{r.jenis_hunian || 'MENGHUNI'}</td>
                      <td className="py-2.5 px-4 text-slate-500 italic">{r.keterangan || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
