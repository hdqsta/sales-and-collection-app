<?php

namespace App\Services;

use RuntimeException;

/** Kesalahan isi satu baris file import; pesannya ditampilkan ke admin. */
class RowError extends RuntimeException {}
