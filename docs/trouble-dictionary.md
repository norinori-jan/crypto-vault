# crypto-vault 困った時辞書

画面と同じ症状を収録します。コマンド先頭でUTF-8を設定します。

## ボタンが押せない
- 症状の理由: JavaScript例外、重なり、描画前バインド、古いキャッシュ。
- 今すぐ: 更新を確認、ビルド番号を確認。
- PowerShell:
```powershell
[Console]::OutputEncoding=[System.Text.UTF8Encoding]::new();$ErrorActionPreference="Stop";$r=Get-ChildItem $HOME -Directory -Recurse -Force -ErrorAction SilentlyContinue|Where-Object{Test-Path (Join-Path $_.FullName ".git")} |Where-Object{$_.Name -in "crypto-vault","security-hub"}|Select-Object -First 1;if($r){Set-Location $r.FullName;git status --short --branch}
```
- それでもダメなら: 別ブラウザの新しいタブで公開URLを開く。

## 古い画面が出る
- 理由: Safariタブとホーム画面PWAの保存領域・キャッシュが別。
- 今すぐ: 更新を確認を押し、ビルド番号を確認。
- それでもダメなら: ホーム画面のアプリを削除して入れ直す。

## PRがマージされていない
- 理由: 作業ブランチが公開mainとは別。
- 今すぐ: `gh pr status` を確認。
- PowerShell:
```powershell
[Console]::OutputEncoding=[System.Text.UTF8Encoding]::new();$ErrorActionPreference="Stop";Set-Location (Get-ChildItem $HOME -Directory -Recurse -Force -ErrorAction SilentlyContinue|Where-Object{Test-Path (Join-Path $_.FullName ".git")} |Where-Object{$_.Name -eq "crypto-vault"}|Select-Object -First 1).FullName;gh pr status
```

## push拒否
- 理由: 保護ブランチ、認証、未コミット差分、リモート更新。
- 今すぐ:
```powershell
[Console]::OutputEncoding=[System.Text.UTF8Encoding]::new();$ErrorActionPreference="Stop";$r=Get-ChildItem $HOME -Directory -Recurse -Force -ErrorAction SilentlyContinue|Where-Object{Test-Path (Join-Path $_.FullName ".git")} |Where-Object{$_.Name -eq "crypto-vault"}|Select-Object -First 1;if($r){Set-Location $r.FullName;git fetch origin --prune;git status --short --branch;git switch -c feature/crypto-lab-recovery;git push -u origin HEAD}
```

## 復号失敗
- 理由: マスターパスワード、保存形式、反復回数、破損。
- 今すぐ: 元データとバックアップを上書きせず保管。
- それでもダメなら: 別のバックアップ世代を確認し、推測で上書きしない。

## バックアップが見つからない
- 理由: 保存先、ファイル名、iCloud同期、別保存領域。
- 今すぐ:
```powershell
[Console]::OutputEncoding=[System.Text.UTF8Encoding]::new();$ErrorActionPreference="Stop";Get-ChildItem $HOME -Recurse -File -Filter "kagi-backup_*.json" -ErrorAction SilentlyContinue|Sort-Object LastWriteTime -Descending|Select-Object -First 20 FullName,Length,LastWriteTime
```

## ネミ語の置換表が読めない
- 理由: パスコード違い、形式不一致、表欠落。
- 今すぐ: プロファイル名とパスコードを確認し、推測で上書きしない。
- それでもダメなら: 元ファイルを削除せず安全停止する。

## 音声が使えない
- 理由: iPhone Safariの権限拒否、ブラウザ非対応、マイク利用不可。
- 今すぐ: テキスト入力とボタン操作へ切り替える。
- それでもダメなら: 設定でマイク許可を確認し、別ブラウザで再試行する。
