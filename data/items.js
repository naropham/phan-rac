// Danh mục phân loại theo quy định của 荒川区 (các trang cập nhật 10–11/2026).
// inferred: true = trang quận không nêu đích danh món này, suy ra từ quy tắc chung.

const R = 'https://www.city.arakawa.tokyo.jp/';
const B = R + 'a025/recycle/bunbetsu/';
export const SOURCES = {
  gomi: B + 'gomi.html', plastic: R + 'a025/recycle/plastic/main/throwaway.html', pet: B + 'pet_bottle_dashikata.html',
  cans: B + 'kan_dashikata.html', tray: B + 'torei_dashikata.html', cloth: B + 'kofunodasikata.html',
  battery: B + 'denntinodasikata.html', recharge: B + 'judensikidenti.html', paper: B + 'koshi_dashikata.html',
  sodai: R + 'a025/recycle/sodaigomi/sodaigomi-2.html', kaden: B + 'shobun.html', pc: B + 'home-pc.html', spray: B + 'gasu.html',
  oil: B + 'haishokuyurecycle.html', lamp: B + 'keikoukanrecycle.html', small: B + 'kogatakaden1.html',
  mid: B + 'tyuugatakadenrecycle.html', medical: B + 'tyuusyabari.html', points: B + 'kixyotennkaisixyuusisetu.html',
};

export const CATEGORIES = {
  burn: { mark: '燃', vi: 'Rác cháy được', ja: '燃やすごみ', how: 'Túi bán trong suốt, buộc kín. Vắt ráo nước rác bếp.' },
  nonburn: { mark: '不', vi: 'Rác không cháy', ja: '燃やさないごみ', how: 'Túi bán trong suốt. Đồ sắc nhọn bọc giấy, ghi 「キケン」.' },
  plastic: { mark: 'プ', vi: 'Nhựa', ja: 'プラスチック', how: 'Tráng sạch, bỏ chung một túi nhìn thấy bên trong. Chỉ đồ 100% nhựa, cạnh dài tối đa 30cm.' },
  cans: { mark: '缶', vi: 'Lon, chai thủy tinh', ja: 'びん・缶', how: 'Tráng sạch, bỏ thẳng vào thùng container, mang túi về.' },
  paper: { mark: '紙', vi: 'Giấy tái chế', ja: '古紙', how: 'Phân theo loại, buộc bằng dây. Không dùng băng keo.' },
  pet: { mark: 'ペ', vi: 'Chai PET, khay xốp', ja: 'ペットボトル・食品用トレイ', how: 'Bỏ nắp và nhãn, tráng, đạp bẹp, bỏ vào lưới. Khay xốp rửa sạch, bỏ vào lưới.' },
  cloth: { mark: '布', vi: 'Quần áo, vải', ja: '古布', how: 'Túi nilon trong, ghi 「古布」. Không mang ra khi trời mưa.' },
  sodai: { mark: '粗', vi: 'Rác cồng kềnh', ja: '粗大ごみ', how: 'Đặt lịch trước và trả phí. Áp dụng cho đồ có một cạnh trên 30cm.' },
  drop: { mark: '持', vi: 'Mang đến điểm thu hồi', ja: '拠点回収', how: 'Mang đến cơ sở của quận, không để ở điểm rác.' },
  shop: { mark: '店', vi: 'Trả về cửa hàng, hãng', ja: '区では収集しません', how: 'Quận không thu. Liên hệ nơi bán hoặc nhà sản xuất.' },
};

const it = (cat, src, vi, ja, k, steps, extra = {}) =>
  ({ cat, src, vi, ja, k: k ? k.split('|') : [], steps: steps.split('|'), ...extra });
const inf = { inferred: true };
const WASH = 'Tráng nước hoặc lau sạch|Bỏ chung túi nhựa';
const DIRTY = 'Không rửa sạch được thì bỏ rác cháy được.';
const SODAI = 'Đặt lịch qua web hoặc gọi 03-6420-3353|Mua tem 有料粗大ごみ処理券 đúng số tiền|Ghi tên hoặc 4 số cuối mã tiếp nhận và ngày thu, dán lên đồ|Để ra trước 8:00 ngày đã hẹn';
const LAWAPP = 'Hỏi cửa hàng đã bán hoặc cửa hàng điện máy để họ thu hồi|Trả phí tái chế theo luật';
const RECHARGE = 'Dùng cho cạn pin|Dán băng keo cách điện vào các cực kim loại|Mang đến hộp thu hồi ở cơ sở của quận, hoặc cửa hàng điện máy có tham gia JBRC';
const FIRE = 'Không bỏ vào bất kỳ túi rác nào: pin bị ép trong xe rác có thể gây cháy.';
const SMALLBOX = 'Tháo pin và thẻ nhớ|Bỏ vào hộp vàng thu đồ điện nhỏ (khe 30×15cm) ở trụ sở quận hoặc ふれあい館';
const BURN = 'Bỏ túi rác cháy được';
const TIED = 'Gói kín|Bỏ túi rác cháy được';
const METAL = 'Bỏ túi rác không cháy';
const NOBATT = 'Tháo pin|Bỏ túi rác không cháy';
const ASK = 'Quận không thu|Hỏi nơi bán, hãng sản xuất hoặc gọi 03-3892-4671';
const OVER = 'Cạnh trên 30cm là rác cồng kềnh.';
const UNDER = 'Cạnh tối đa 30cm: bọc giấy, ghi 「キケン」, bỏ rác không cháy.';
const UNDERE = 'Cạnh tối đa 30cm và không có pin sạc thì bỏ rác không cháy.';
const RECH = 'Loại có pin sạc: mang đến điểm thu hồi.';

export const ITEMS = [
  // Giấy
  it('paper', 'paper', 'Hộp sữa giấy', '牛乳パック', 'hộp sữa|vỏ hộp sữa|hộp nước trái cây|hộp giấy đựng nước|紙パック|ぎゅうにゅうパック|かみパック|milk carton', 'Tráng sạch bên trong|Để khô|Cắt mở ra, trải phẳng|Buộc chồng lại bằng dây',
    { parts: [['Nắp nhựa', 'plastic']], note: 'Hộp có lớp nhôm bên trong hoặc in nhũ vàng/bạc thì bỏ rác cháy được.' }),
  it('burn', 'paper', 'Hộp giấy tráng nhôm (sữa để lâu, rượu, nước ép)', 'アルミ付き紙パック', 'hộp sữa tráng bạc|hộp rượu giấy|アルミ加工紙パック', 'Tráng sạch|Bỏ chung túi rác cháy được'),
  it('paper', 'paper', 'Báo, tờ rơi', '新聞・折り込み広告', 'báo giấy|tờ rơi|quảng cáo|しんぶん|チラシ|ちらし|newspaper', 'Gộp báo và tờ rơi kèm theo|Buộc bằng dây'),
  it('paper', 'paper', 'Sách, tạp chí', '本・雑誌', 'sách cũ|truyện tranh|vở|tạp chí|ほん|ざっし|まんが|漫画|book', 'Gộp thành chồng|Buộc bằng dây'),
  it('paper', 'paper', 'Thùng carton', '段ボール', 'thùng giấy|bìa carton|hộp carton|thùng các tông|だんぼーる|ダンボール|cardboard', 'Lấy hết đồ bên trong|Ép phẳng|Buộc chồng lại bằng dây', { note: 'Vật liệu chèn bên trong bỏ riêng: màng, túi khí nhựa bỏ rác nhựa.' }),
  it('paper', 'paper', 'Hộp giấy, túi giấy, giấy gói', '雑がみ', 'hộp bánh kẹo giấy|hộp khăn giấy|túi giấy|giấy gói|giấy a4|giấy in|giấy photo|lõi giấy vệ sinh|catalogue|ざつがみ|紙袋|かみぶくろ|空き箱|包装紙|コピー用紙|トイレットペーパーの芯', 'Gỡ phần không phải giấy (màng nhựa, quai túi)|Buộc bằng dây, hoặc cho vào túi giấy rồi buộc miệng', { note: 'Giấy dính thức ăn, giấy hủy vụn hoặc có thông tin cá nhân: bỏ rác cháy được.' }),
  it('burn', 'paper', 'Khăn giấy, giấy bẩn', 'ティッシュ・汚れた紙', 'giấy ăn|giấy lau|khăn giấy đã dùng|ちりがみ|てぃっしゅ|tissue', 'Bỏ túi rác cháy được'),
  it('burn', 'paper', 'Hóa đơn, giấy in nhiệt', 'レシート・感熱紙', 'hoá đơn|biên lai|bill|れしーと|receipt', 'Bỏ túi rác cháy được', { note: 'Giấy in nhiệt không tái chế được.' }),
  it('burn', 'paper', 'Cốc giấy, đĩa giấy', '紙コップ・紙皿', 'ly giấy|cốc cà phê giấy|bát giấy|かみこっぷ|かみざら|paper cup', 'Đổ hết nước, thức ăn thừa|Bỏ túi rác cháy được'),
  it('burn', 'paper', 'Ảnh, bưu thiếp ép dán', '写真・圧着はがき', 'hình chụp|bưu thiếp|しゃしん|photo', 'Bỏ túi rác cháy được'),
  it('burn', 'paper', 'Hộp giấy bột giặt, hộp nhang', '香りの付いた紙箱', 'hộp bột giặt|hộp nhang|hộp hương|洗剤の箱|線香の箱', 'Bỏ túi rác cháy được', { note: 'Giấy có mùi thơm làm hỏng giấy tái chế.' }),
  it('burn', 'paper', 'Băng keo, nhãn dán', '粘着テープ・シール', 'băng dính|sticker|tem dán|ガムテープ|しーる|tape', 'Bỏ túi rác cháy được'),
  it('burn', 'paper', 'Giấy hủy vụn', 'シュレッダーした紙', 'giấy cắt vụn|giấy tờ cá nhân|しゅれっだー', 'Bỏ túi rác cháy được'),

  // Chai PET, khay
  it('pet', 'pet', 'Chai nhựa PET trong suốt', 'ペットボトル', 'chai nhựa|chai nước|chai trà|chai pet|chai nước suối|ぺっとぼとる|pet bottle', 'Tháo nắp và nhãn|Tráng sơ bên trong|Đạp bẹp|Bỏ thẳng vào lưới, mang túi về',
    { parts: [['Nắp và nhãn', 'plastic']], note: 'Chai có màu hoặc không rửa sạch được thì bỏ rác cháy được.' }),
  it('burn', 'pet', 'Chai PET có màu', '色つきペットボトル', 'chai nhựa màu|chai nhựa xanh', 'Tháo nắp và nhãn|Bỏ túi rác cháy được', { parts: [['Nắp và nhãn', 'plastic']] }),
  it('burn', 'pet', 'Chai dầu ăn bằng nhựa', '油のボトル', 'chai dầu|vỏ chai dầu ăn|chai nhựa dính dầu|あぶらのぼとる', 'Để ráo hết dầu|Bỏ túi rác cháy được'),
  it('plastic', 'pet', 'Nắp chai, nhãn chai nhựa', 'キャップ・ラベル', 'nắp nhựa|nắp chai|nhãn chai|きゃっぷ|らべる|cap', 'Tháo khỏi chai|Bỏ chung túi nhựa', { note: 'Nhãn bằng giấy thì bỏ rác cháy được.' }),
  it('pet', 'tray', 'Khay xốp đựng thịt, cá', '発泡スチロール製食品用トレイ', 'khay xốp|khay thịt|khay cá|khay trắng|食品トレイ|白色トレイ|とれい|トレー|tray', 'Bóc nhãn và màng bọc|Rửa nhẹ|Bỏ thẳng vào lưới (khay trắng và khay màu chung nhau)', { note: 'Khay xốp bẻ gãy "rắc" và tăm đâm thủng dễ. Khay nhựa cứng thì bỏ rác nhựa.' }),

  // Lon, chai thủy tinh
  it('cans', 'cans', 'Lon nước, lon bia', 'アルミ缶・スチール缶', 'lon|lon bia|lon coca|lon nhôm|lon cà phê|かん|缶|空き缶|あきかん|ビール缶|can', 'Tráng sơ bên trong|Bỏ thẳng vào container, mang túi về'),
  it('cans', 'cans', 'Hộp đồ hộp', '缶詰の缶', 'đồ hộp|lon cá hộp|hộp cá|hộp thiếc|lon sữa bột|かんづめ|缶詰|tin', 'Tráng sạch|Bỏ thẳng vào container', { note: 'Lon đựng dầu thì bỏ rác không cháy.', inferred: true }),
  it('cans', 'cans', 'Chai, lọ thủy tinh đựng đồ ăn uống', '飲食料用びん', 'chai thủy tinh|chai thuỷ tinh|chai bia|chai rượu|lọ mứt|hũ thủy tinh|びん|瓶|ビール瓶|空きびん|ジャムの瓶|glass bottle', 'Tháo nắp|Tráng sơ bên trong|Bỏ nhẹ tay vào container, mang túi về', { note: 'Nắp nhựa bỏ rác nhựa, nắp kim loại bỏ rác không cháy.' }),
  it('cans', 'medical', 'Lọ thuốc viên thủy tinh', '錠剤の薬びん', 'lọ thuốc|chai thuốc|くすりびん|薬の瓶', 'Tráng sạch|Bỏ vào container'),
  it('nonburn', 'cans', 'Chai mỹ phẩm, chai dầu thủy tinh', '化粧品のびん・油のびん', 'lọ mỹ phẩm|chai nước hoa|lọ kem|chai dầu thủy tinh|lon dầu|けしょうひん|香水', 'Dùng hết bên trong|Bỏ túi rác không cháy', { note: 'Container tái chế chỉ nhận chai lọ đựng đồ ăn uống.', inferred: true }),

  // Nhựa
  it('plastic', 'plastic', 'Túi nilon', 'ビニール袋', 'túi ni lông|túi bóng|bao ni lông|túi siêu thị|びにーるぶくろ|レジ袋|ポリ袋|plastic bag', WASH, { note: DIRTY }),
  it('plastic', 'plastic', 'Vỏ gói bánh kẹo, snack', 'お菓子の袋', 'gói snack|vỏ kẹo|bao bì bánh|vỏ mì gói|gói mì tôm|おかしのふくろ', 'Rũ sạch vụn|Bỏ chung túi nhựa', { note: 'Có dấu プラ là được, kể cả mặt trong tráng nhôm.' }),
  it('plastic', 'plastic', 'Túi thực phẩm đông lạnh', '冷凍食品の袋', 'bao đồ đông lạnh|れいとうしょくひん', WASH, { note: DIRTY }),
  it('plastic', 'plastic', 'Hộp cơm bento bằng nhựa', '弁当容器', 'hộp cơm|hộp bento|hộp đựng thức ăn mang về|hộp nhựa đồ ăn|べんとう|お弁当', WASH, { note: 'Hộp bằng giấy, hoặc không rửa sạch được, thì bỏ rác cháy được.' }),
  it('plastic', 'plastic', 'Hộp mì ly bằng nhựa', 'カップ麺容器', 'mì ly|mì cốc|hộp mì|tô mì ăn liền|かっぷめん|カップラーメン|cup noodle', 'Đổ hết nước, thức ăn thừa|' + WASH, { note: 'Ly bằng giấy hoặc còn dính dầu thì bỏ rác cháy được.' }),
  it('plastic', 'plastic', 'Vỉ trứng nhựa', '卵パック', 'hộp trứng|khay trứng|たまごぱっく|egg carton', WASH, { note: 'Vỉ giấy sạch thì bỏ giấy tái chế, bẩn thì bỏ rác cháy được.' }),
  it('plastic', 'plastic', 'Hộp natto', '納豆パック', 'natto|なっとう', 'Ngâm nước 1 phút rồi đổ đi, tráng lại|Bỏ chung túi nhựa', { note: DIRTY }),
  it('plastic', 'plastic', 'Chai dầu gội, sữa tắm, nước giặt', '洗剤等の容器', 'chai dầu gội|chai sữa tắm|chai nước giặt|chai nước rửa chén|dầu gội|sữa tắm|シャンプー|しゃんぷーぼとる|せんざい|shampoo', 'Dùng hết, tráng sạch|Bỏ chung túi nhựa', { note: 'Đầu bơm có lò xo kim loại thì tháo ra, bỏ riêng.' }),
  it('plastic', 'plastic', 'Túi refill (túi thay thế)', '詰め替え用の袋', 'túi refill|gói nước giặt thay thế|つめかえ', 'Dùng hết, tráng sạch|Bỏ chung túi nhựa'),
  it('plastic', 'plastic', 'Chai gia vị nhựa (mayonnaise, tương cà)', '調味料容器', 'chai tương cà|chai mayonnaise|chai nước tương|chai nước mắm nhựa|tuýp wasabi|まよねーず|ケチャップ|ちょうみりょう', WASH, { note: 'Chai trong suốt có dấu PET, đã rửa sạch thì bỏ chung chai PET. ' + DIRTY }),
  it('plastic', 'plastic', 'Màng bọc thực phẩm', 'ラップ', 'màng bọc|giấy bọc thực phẩm|らっぷ|wrap', WASH, { note: DIRTY }),
  it('plastic', 'plastic', 'Vỉ thuốc', '錠剤シート', 'vỉ thuốc viên|くすりのしーと|薬のシート', 'Lấy hết thuốc|Bỏ chung túi nhựa'),
  it('plastic', 'plastic', 'Mút xốp chèn hàng', '緩衝材', 'xốp bong bóng|xốp nổ|xốp chèn|かんしょうざい|プチプチ|発泡スチロール|styrofoam', 'Bỏ chung túi nhựa', { note: 'Cạnh dài trên 30cm thì là rác cồng kềnh.' }),
  it('plastic', 'plastic', 'Hộp nhựa bảo quản', '保存容器', 'hộp tupperware|hộp đựng thực phẩm nhựa|たっぱー|タッパー', WASH, { note: 'Chỉ đồ 100% nhựa, cạnh dài tối đa 30cm.' }),
  it('plastic', 'plastic', 'Bàn chải đánh răng', '歯ブラシ', 'bàn chải|はぶらし|toothbrush', 'Rửa sạch|Bỏ chung túi nhựa', { note: 'Bàn chải điện thì khác: xem "Bàn chải điện, máy cạo râu".' }),
  it('plastic', 'plastic', 'Móc áo nhựa', 'プラスチックハンガー', 'móc quần áo|mắc áo|はんがー|ハンガー|hanger', 'Bỏ chung túi nhựa', { note: 'Móc có đầu kim loại: rác cháy được. Móc kim loại hoàn toàn: rác không cháy.' }),
  it('plastic', 'plastic', 'Đồ chơi nhựa', 'プラスチックのおもちゃ', 'đồ chơi|おもちゃ|toy', 'Kiểm tra không có pin, kim loại|Bỏ chung túi nhựa', { note: 'Có lẫn vật liệu khác thì phân theo phần nhiều hơn. Phải tháo pin.' }),
  it('plastic', 'plastic', 'Vỏ hộp CD, DVD', 'CD・DVDケース', 'hộp đĩa|しーでぃーけーす', 'Bỏ giấy bìa ra|Bỏ chung túi nhựa', { parts: [['Đĩa CD, DVD', 'burn']] }),
  it('plastic', 'plastic', 'Ống hút, thìa dĩa nhựa', 'ストロー・プラスプーン', 'ống hút|thìa nhựa|muỗng nhựa|nĩa nhựa|すとろー|スプーン|straw', WASH, inf),
  it('plastic', 'plastic', 'Chậu, xô nhựa nhỏ', 'プラスチックのバケツ・洗面器', 'xô nhựa|chậu nhựa|thau nhựa|rổ nhựa|ばけつ', 'Kiểm tra đồ 100% nhựa, cạnh dài tối đa 30cm|Bỏ chung túi nhựa', { note: 'Trên 30cm hoặc xô quai kim loại thì không bỏ vào nhựa.', inferred: true }),

  // Rác cháy
  it('burn', 'gomi', 'Rác nhà bếp, thức ăn thừa', '生ごみ', 'đồ ăn thừa|thức ăn|vỏ trái cây|vỏ rau|xương|vỏ trứng|bã cà phê|bã trà|vỏ tôm|vỏ sò|なまごみ|food waste', 'Vắt thật ráo nước|Buộc kín trong túi rác cháy được'),
  it('burn', 'gomi', 'Dầu ăn đã dùng', '食用油', 'dầu ăn|dầu chiên|dầu mỡ|mỡ thừa|dầu cũ|しょくようあぶら|てんぷら油|天ぷら油|廃食油|cooking oil', 'Để nguội|Thấm vào giấy hoặc dùng bột làm đông|Bỏ túi rác cháy được', { note: 'Dầu thực vật có thể mang đi tái chế: lọc cặn, đựng chai có nắp kín, đem đến điểm thu hồi của quận. Đừng đổ xuống bồn rửa.', alt: 'drop' }),
  it('burn', 'gomi', 'Tã giấy', '紙おむつ', 'bỉm|tã em bé|tã người lớn|かみおむつ|おむつ|diaper', 'Bỏ chất thải vào bồn cầu|Gói kín, bỏ túi rác cháy được'),
  it('burn', 'gomi', 'Băng vệ sinh', '生理用品', 'せいりようひん|ナプキン', 'Gói kín|Bỏ túi rác cháy được', inf),
  it('burn', 'plastic', 'Khẩu trang', 'マスク', 'khẩu trang y tế|ますく|mask', 'Bỏ túi rác cháy được'),
  it('burn', 'gomi', 'Giày dép, túi xách da', '靴・かばん', 'giày|dép|túi xách|cặp sách|ví da|thắt lưng|đồ da|くつ|かばん|革製品|サンダル|shoes', 'Bỏ túi rác cháy được', { note: 'Túi, vali có cạnh trên 30cm là rác cồng kềnh.' }),
  it('burn', 'gomi', 'Đồ cao su (găng tay, ủng)', 'ゴム製品', 'găng tay cao su|ủng|dây thun|cao su|ごむ|ゴム手袋', 'Bỏ túi rác cháy được'),
  it('burn', 'gomi', 'Đĩa CD, DVD, băng video', 'CD・DVD・ビデオテープ', 'đĩa cd|đĩa dvd|đĩa nhạc|băng video|しーでぃー|でぃーぶいでぃー|びでおてーぷ', 'Bỏ túi rác cháy được', { parts: [['Vỏ hộp nhựa', 'plastic']] }),
  it('burn', 'gomi', 'Gói gia vị nhỏ, đồ nhựa không rửa sạch được', '汚れの落ちないプラスチック', 'gói tương nhỏ|gói nước sốt|nhựa bẩn|keo dán|よごれたぷらすちっく|調味料小袋', 'Bỏ túi rác cháy được'),
  it('burn', 'gomi', 'Cành cây, lá, hoa', '草木・枝・葉', 'cây|lá cây|cành cây|hoa tươi|cỏ|くさ|えだ|はな|花', 'Cắt ngắn tối đa 30cm|Mỗi lần khoảng 3 túi'),
  it('burn', 'gomi', 'Đũa gỗ, tăm, que xiên', '割り箸・つまようじ', 'đũa dùng một lần|đũa tre|tăm|que xiên|わりばし|竹串|chopsticks', 'Bọc đầu nhọn|Bỏ túi rác cháy được', inf),
  it('burn', 'gomi', 'Tàn thuốc lá', 'たばこの吸い殻', 'thuốc lá|đầu lọc|すいがら|cigarette', 'Dập tắt, nhúng nước|Bỏ túi rác cháy được', { note: 'Thuốc lá điện tử thì khác: có pin, phải mang đi thu hồi.', inferred: true }),
  it('burn', 'gomi', 'Thú nhồi bông', 'ぬいぐるみ', 'gấu bông|ぬいぐるみ', 'Tháo pin nếu có|Bỏ túi rác cháy được', { note: 'Cạnh trên 30cm là rác cồng kềnh.', inferred: true }),
  it('burn', 'medical', 'Lọ thuốc nhỏ mắt, túi truyền, ống dẫn', '目薬容器・点滴バッグ・チューブ', 'thuốc nhỏ mắt|lọ nhỏ mũi|túi truyền dịch|めぐすり|点鼻薬|吸入器', 'Làm rỗng bên trong|Bỏ túi rác cháy được', { note: 'Dù có dấu プラ vẫn bỏ rác cháy được.' }),
  it('burn', 'cloth', 'Gối, đệm ngồi nhỏ', '枕・クッション', 'gối|gối ôm|đệm ngồi|まくら|座布団|ざぶとん|pillow', 'Cạnh tối đa 30cm: bỏ túi rác cháy được', { note: 'Trên 30cm là rác cồng kềnh. Không bỏ vào 古布 vì có bông.', inferred: true }),

  // Vải
  it('cloth', 'cloth', 'Quần áo còn mặc được', '古着・衣類', 'quần áo|quần áo cũ|áo|quần|đồ lót|ふるぎ|いるい|洋服|服|ふく|clothes', 'Giặt sạch, để nguyên cúc và khóa|Không cắt nhỏ|Cho vào túi nilon trong, ghi 「古布」|Để ở điểm thu tái chế, không mang ra khi trời mưa', { note: 'Quần áo bẩn hoặc rách thì bỏ rác cháy được.' }),
  it('burn', 'gomi', 'Quần áo rách, bẩn', '汚れた衣類', 'giẻ lau|vải rách|tất|vớ|quần áo rách|よごれたふく|靴下|くつした', 'Bỏ túi rác cháy được'),
  it('cloth', 'cloth', 'Khăn, ga giường, chăn mỏng, rèm', 'タオル・シーツ・毛布・カーテン', 'khăn tắm|khăn mặt|ga giường|ga trải giường|mền|chăn len|rèm cửa|たおる|しーつ|もうふ|かーてん|towel', 'Giặt sạch|Cho vào túi nilon trong, ghi 「古布」|Không mang ra khi trời mưa', { note: 'Chăn bông, gối, thảm không nhận ở 古布.' }),

  // Rác không cháy
  it('nonburn', 'gomi', 'Cốc, ly thủy tinh', 'コップ・グラス類', 'ly thủy tinh|cốc thủy tinh|ly vỡ|kính vỡ|thủy tinh vỡ|gương|がらす|ガラス|こっぷ|割れたガラス|鏡|glass', 'Bọc bằng giấy báo|Ghi 「キケン」 bên ngoài|Bỏ túi rác không cháy'),
  it('nonburn', 'gomi', 'Bát đĩa sứ, gốm', '陶磁器', 'bát|chén|đĩa sứ|tô|chén bát vỡ|đồ sứ|とうじき|茶碗|ちゃわん|皿|さら|食器|ceramic', 'Đồ vỡ: bọc giấy, ghi 「キケン」|Bỏ túi rác không cháy'),
  it('nonburn', 'gomi', 'Nồi, chảo', '鍋・フライパン', 'nồi|chảo|xoong|なべ|ふらいぱん|やかん|pan|pot', 'Bỏ túi rác không cháy', { note: 'Cạnh trên 30cm có thể tính là rác cồng kềnh, hỏi trung tâm nếu đồ lớn.' }),
  it('nonburn', 'gomi', 'Dao, kéo, dao lam', '包丁・はさみ', 'dao|dao bếp|kéo|lưỡi lam|dao cạo|kim khâu|ほうちょう|はさみ|カミソリ|刃物|はもの|knife', 'Bọc bằng bìa dày|Ghi 「キケン」|Bỏ túi rác không cháy'),
  it('nonburn', 'gomi', 'Giấy bạc, khay nhôm', 'アルミホイル', 'giấy nhôm|màng nhôm|khay nhôm|あるみほいる|アルミ箔|foil', 'Bỏ túi rác không cháy'),
  it('nonburn', 'gomi', 'Ô, dù', '傘', 'ô|dù|cây dù|cái ô|かさ|ビニール傘|umbrella', 'Bỏ rác không cháy'),
  it('nonburn', 'gomi', 'Thìa dĩa kim loại, đồ kim loại nhỏ', '小さな金属製品', 'thìa inox|muỗng|nĩa|đinh|ốc vít|móc sắt|ワイヤーハンガー|くぎ|きんぞく|金属|metal', 'Bọc đầu nhọn, ghi 「キケン」|Bỏ túi rác không cháy', inf),
  it('nonburn', 'lamp', 'Bóng đèn, đèn LED', '電球・LED', 'bóng đèn|đèn led|bóng đèn tròn|でんきゅう|light bulb', 'Bọc bằng hộp cũ hoặc giấy|Đã vỡ thì ghi 「キケン」|Bỏ túi rác không cháy'),
  it('nonburn', 'lamp', 'Đèn huỳnh quang', '蛍光管', 'đèn tuýp|bóng đèn tuýp|đèn neon|けいこうかん|蛍光灯|けいこうとう|fluorescent', 'Bọc bằng hộp hoặc giấy báo|Đã vỡ thì ghi 「キケン」|Bỏ túi rác không cháy', { note: 'Đèn còn nguyên có thể mang đến điểm thu hồi của quận để tái chế.', alt: 'drop' }),
  it('nonburn', 'spray', 'Bình xịt, bình ga mini', 'スプレー缶・カセットボンベ', 'bình xịt|chai xịt|keo xịt tóc|bình ga|ga mini|bình gas|lon xịt côn trùng|すぷれー|かせっとぼんべ|ガス缶|ガスボンベ|spray', 'Dùng hết sạch, xả ở ngoài trời xa lửa|Không đục lỗ|Để túi riêng nhìn thấy bên trong, ghi 「キケン」|Mang ra ngày rác không cháy', { danger: 'Không bỏ chung lon nước: bình còn khí gây cháy xe rác.' }),
  it('nonburn', 'spray', 'Bật lửa', 'ライター', 'hộp quẹt|bật lửa ga|らいたー|lighter', 'Dùng hết ga|Để túi riêng nhìn thấy bên trong, ghi 「キケン」|Mang ra ngày rác không cháy', { danger: 'Tuyệt đối không bỏ lẫn vào túi nhựa.' }),
  it('nonburn', 'battery', 'Pin khô AA, AAA', '乾電池', 'pin|pin tiểu|pin đũa|pin con ó|pin kiềm|かんでんち|電池|でんち|アルカリ電池|battery', 'Dán băng keo hai đầu cực|Bỏ túi rác không cháy', { note: 'Pin sạc và pin cúc áo SR/PR/LR không bỏ ở đây.' }),
  it('nonburn', 'battery', 'Pin đồng xu CR, BR', 'コイン型リチウム電池', 'pin cr2032|cr2032|pin đồng xu|pin remote xe|こいんがたでんち', 'Dán băng keo kín hai mặt|Bỏ túi rác không cháy'),
  it('nonburn', 'gomi', 'Đồ điện nhỏ không có pin sạc', '小型の家電製品', 'máy sấy tóc|bàn ủi|bàn là|ấm điện|đồ điện|máy sấy|どらいやー|ドライヤー|アイロン|電気ケトル|appliance', 'Kiểm tra không có pin sạc bên trong|Bỏ túi rác không cháy', { note: 'Cạnh trên 30cm là rác cồng kềnh. Đồ có dây cắm tối đa khoảng 50cm có thể đặt lịch mang đi tái chế miễn phí: 03-5692-6690.' }),

  // Mang đến điểm thu hồi
  it('drop', 'recharge', 'Pin sạc, pin lithium', '小型充電式電池', 'pin sạc|pin lithium|pin li-ion|pin điện thoại|pin laptop|pin máy hút bụi|じゅうでんち|充電池|リチウムイオン電池|りちうむいおん|rechargeable battery', RECHARGE, { danger: FIRE, note: 'Pin phồng thì cửa hàng JBRC không nhận, hãy gọi 03-3892-4671.' }),
  it('drop', 'recharge', 'Sạc dự phòng', 'モバイルバッテリー', 'pin dự phòng|cục sạc dự phòng|もばいるばってりー|power bank', RECHARGE, { danger: FIRE, note: 'Không tháo rời.' }),
  it('drop', 'recharge', 'Quạt cầm tay, đồ có pin sạc liền', 'ハンディーファン・充電式製品', 'quạt mini|quạt cầm tay|tai nghe bluetooth|tai nghe không dây|loa bluetooth|はんでぃーふぁん|ワイヤレスイヤホン', RECHARGE, { danger: FIRE, note: 'Đồ trên 30cm thì gọi hỏi trước.' }),
  it('drop', 'recharge', 'Bàn chải điện, máy cạo râu', '電動歯ブラシ・電気シェーバー', 'bàn chải đánh răng điện|máy cạo râu|でんどうはぶらし|しぇーばー', RECHARGE, { danger: FIRE }),
  it('drop', 'recharge', 'Thuốc lá điện tử, IQOS', '加熱式たばこ・電子たばこ', 'iqos|glo|ploom|vape|かねつしきたばこ|アイコス', 'Mang thân máy đến cửa hàng thu hồi của hãng (IQOS, glo, Ploom, with2)|Loại khác: gọi 03-3892-4671', { danger: FIRE }),
  it('drop', 'small', 'Điện thoại, máy tính bảng', '携帯電話・スマートフォン', 'điện thoại cũ|smartphone|iphone|tablet|ipad|máy tính bảng|けいたいでんわ|すまほ|スマホ|タブレット|phone', 'Xóa dữ liệu|' + SMALLBOX, { danger: 'Không bỏ vào túi rác. Máy không tháo được pin thì bỏ vào hộp pin sạc (小型充電式電池), không bỏ hộp vàng.' }),
  it('drop', 'small', 'Máy ảnh, máy chơi game cầm tay, máy tính bỏ túi', 'デジカメ・携帯ゲーム機・電卓', 'máy ảnh|máy quay|máy game|từ điển điện tử|kim từ điển|máy nghe nhạc|máy tính casio|でじかめ|カメラ|ゲーム機|電子辞書|camera', SMALLBOX, { note: 'Không tháo được pin thì mang đến hộp pin sạc.' }),
  it('drop', 'small', 'Cục sạc, adapter', 'ACアダプタ', 'củ sạc|bộ sạc|dây sạc|adapter|充電器|じゅうでんき|charger', SMALLBOX),
  it('drop', 'points', 'Hộp mực máy in', 'インクカートリッジ', 'mực in|hộp mực|いんくかーとりっじ|ink', 'Mang đến hộp thu hồi ở cơ sở của quận'),
  it('drop', 'points', 'Nhiệt kế, máy đo huyết áp thủy ngân', '水銀体温計・水銀血圧計', 'nhiệt kế|cặp nhiệt độ|すいぎんたいおんけい|体温計|thermometer', 'Bọc kỹ tránh vỡ|Mang đến điểm thu hồi của quận', { danger: 'Không bỏ vào túi rác vì có thủy ngân.' }),
  it('drop', 'mid', 'Lò vi sóng, máy in', '電子レンジ・プリンター', 'lò vi sóng|máy in|máy fax|nồi cơm điện|でんしれんじ|ぷりんたー|炊飯器|すいはんき|microwave', 'Đồ có dây cắm, cạnh tối đa khoảng 50cm: gọi 03-5692-6690 đặt lịch|Tự mang đến kèm giấy tờ tùy thân (miễn phí, tối đa 5 món mỗi lần)', { note: 'Không tự mang được thì đăng ký rác cồng kềnh.', alt: 'sodai' }),

  // Cửa hàng, hãng
  it('shop', 'battery', 'Pin cúc áo SR, PR, LR', 'ボタン電池', 'pin cúc áo|pin đồng hồ|pin nút|lr44|ぼたんでんち|button battery', 'Dán băng keo kín hai mặt|Bỏ vào hộp 「ボタン電池回収缶」 ở cửa hàng điện máy'),
  it('shop', 'kaden', 'Tủ lạnh, tủ đông', '冷蔵庫・冷凍庫', 'tủ lạnh|tủ đông|れいぞうこ|れいとうこ|refrigerator', LAWAPP),
  it('shop', 'kaden', 'Máy giặt, máy sấy quần áo', '洗濯機・衣類乾燥機', 'máy giặt|máy sấy quần áo|せんたくき|かんそうき|washing machine', LAWAPP),
  it('shop', 'kaden', 'Tivi', 'テレビ', 'ti vi|tv|てれび|television', LAWAPP),
  it('shop', 'kaden', 'Máy lạnh, điều hòa', 'エアコン', 'điều hòa|điều hoà|máy điều hòa|えあこん|クーラー|air conditioner', LAWAPP),
  it('shop', 'pc', 'Máy tính, laptop, màn hình', 'パソコン', 'laptop|máy tính|máy tính xách tay|màn hình máy tính|ぱそこん|ノートパソコン|pc|computer', 'Xóa dữ liệu|Gửi về hãng sản xuất (có dấu PCリサイクル thì miễn phí)|Hoặc gửi bưu kiện cho リネットジャパン'),
  it('shop', 'battery', 'Pin xe đạp điện', '電動アシスト自転車のバッテリー', 'ắc quy xe đạp|pin xe đạp trợ lực|でんどうじてんしゃ', 'Hỏi cửa hàng xe đạp, nơi bán xe', { danger: FIRE }),
  it('shop', 'battery', 'Ắc quy ô tô, xe máy', '鉛蓄電池', 'bình ắc quy|ắc quy|なまりちくでんち|バッテリー', 'Hỏi nơi bán hoặc nhà sản xuất'),
  it('shop', 'medical', 'Kim tiêm, bút tiêm insulin', '注射針', 'ống tiêm|kim tiêm|insulin|ちゅうしゃばり|注射器|needle', 'Cho vào hộp chuyên dụng|Trả lại bệnh viện, nhà thuốc đã kê đơn', { danger: 'Không bỏ vào bất kỳ loại rác nào của quận.' }),

  // Cồng kềnh
  it('sodai', 'sodai', 'Bàn, ghế, tủ, kệ', '机・椅子・棚・タンス', 'bàn|ghế|tủ|kệ|sofa|ghế sofa|tủ quần áo|nội thất|つくえ|いす|たな|たんす|ソファ|家具|かぐ|furniture', SODAI),
  it('sodai', 'sodai', 'Chăn bông, nệm futon', '布団', 'chăn|chăn bông|nệm|futon|đệm|mền bông|ふとん|敷布団|掛け布団', SODAI, inf),
  it('sodai', 'sodai', 'Giường, nệm lò xo', 'ベッド・マットレス', 'giường|nệm lò xo|べっど|まっとれす|bed|mattress', SODAI, inf),
  it('sodai', 'sodai', 'Xe đạp', '自転車', 'xe đạp cũ|じてんしゃ|bicycle', SODAI, { note: 'Nên hủy đăng ký chống trộm (防犯登録) trước. Pin xe điện phải tháo và trả cửa hàng.', inferred: true }),
  it('sodai', 'sodai', 'Vali', 'スーツケース', 'va li|hành lý|すーつけーす|キャリーケース|suitcase', SODAI, inf),
  it('sodai', 'sodai', 'Thảm', 'じゅうたん・カーペット', 'thảm trải sàn|かーぺっと|ラグ|carpet', SODAI, inf),
  it('sodai', 'plastic', 'Thùng nhựa đựng quần áo', '衣装ケース', 'tủ nhựa|hộp nhựa lớn|いしょうけーす|収納ケース', SODAI),
  it('sodai', 'sodai', 'Quạt điện, máy hút bụi, lò sưởi', '扇風機・掃除機・ストーブ', 'quạt điện|quạt máy|quạt cây|máy hút bụi|máy sưởi|lò sưởi|せんぷうき|そうじき|すとーぶ|ヒーター|vacuum', SODAI, { note: 'Máy hút bụi không dây: tháo pin sạc mang đến điểm thu hồi.', inferred: true }),

  // Bổ sung theo quy tắc chung của quận (vật liệu, kích thước)
  it('burn', 'gomi', 'Nến', 'ろうそく', 'đèn cầy|sáp thơm|キャンドル|candle', BURN, inf),
  it('burn', 'gomi', 'Bút bi, bút chì, bút lông', 'ペン・鉛筆', 'bút|viết|bút mực|bút màu|えんぴつ|ボールペン|pen|pencil', BURN, inf),
  it('burn', 'gomi', 'Thớt gỗ, đồ gỗ nhỏ', '木製品', 'thớt|muôi gỗ|khung gỗ|đồ gỗ|まな板|まないた|木箱|wood', BURN, { note: OVER, inferred: true }),
  it('burn', 'gomi', 'Miếng rửa chén', 'スポンジ', 'mút rửa bát|miếng rửa bát|bọt biển|すぽんじ|sponge', BURN, inf),
  it('burn', 'gomi', 'Tăm bông, bông tẩy trang', '綿棒・コットン', 'bông ngoáy tai|bông gòn|めんぼう|cotton swab', BURN, inf),
  it('burn', 'gomi', 'Khăn ướt', 'ウェットティッシュ', 'khăn giấy ướt|giấy ướt|おしりふき|wet wipes', BURN, { parts: [['Vỏ gói nhựa', 'plastic']], inferred: true }),
  it('burn', 'gomi', 'Gói hút ẩm, túi gel giữ lạnh', '乾燥剤・保冷剤', 'gói chống ẩm|túi chườm lạnh|đá gel|かんそうざい|ほれいざい|ice pack', BURN, { note: 'Không đổ gel vào bồn rửa.', inferred: true }),
  it('burn', 'gomi', 'Tóc, móng tay, bụi quét nhà', '髪の毛・ほこり', 'tóc|móng tay|bụi|rác quét nhà|かみのけ|ほこり|dust', TIED, inf),
  it('burn', 'gomi', 'Túi rác máy hút bụi', '掃除機の紙パック', 'túi máy hút bụi|そうじきのごみ|vacuum bag', TIED, inf),
  it('burn', 'gomi', 'Băng cá nhân, bông băng', '絆創膏・ガーゼ', 'băng gạc|urgo|gạc|ばんそうこう|ガーゼ|包帯|bandage', TIED, inf),
  it('burn', 'medical', 'Thuốc viên còn thừa', '飲み残しの薬', 'thuốc|thuốc hết hạn|thuốc viên|thuốc tây|くすり|薬|medicine', 'Lấy ra khỏi vỉ, gói vào giấy|Bỏ túi rác cháy được', { parts: [['Vỉ thuốc', 'plastic']], note: 'Đừng đổ xuống bồn cầu, bồn rửa.', inferred: true }),
  it('burn', 'gomi', 'Bao cao su', 'コンドーム', 'bcs|こんどーむ|condom', TIED, inf),
  it('burn', 'gomi', 'Mũ, nón vải', '帽子', 'mũ|nón|mũ lưỡi trai|ぼうし|hat|cap hat', BURN, inf),
  it('burn', 'gomi', 'Kẹo cao su', 'ガム', 'bã kẹo cao su|singum|がむ|chewing gum', 'Gói vào giấy|Bỏ túi rác cháy được', inf),
  it('burn', 'paper', 'Hộp pizza dính dầu', '油の付いたピザの箱', 'hộp pizza|hộp giấy dính dầu|ぴざのはこ|pizza box', BURN, { note: 'Phần còn sạch thì bỏ giấy tái chế.', inferred: true }),
  it('burn', 'paper', 'Giấy nến, giấy nướng bánh', 'クッキングシート', 'giấy nướng|giấy sáp|くっきんぐしーと|baking paper', BURN, inf),
  it('paper', 'paper', 'Lịch treo tường, lịch bàn', 'カレンダー', 'lịch cũ|lịch giấy|かれんだー|calendar', 'Gỡ phần kim loại, nhựa|Buộc bằng dây', inf),
  it('paper', 'paper', 'Phong bì, thư', '封筒・手紙', 'bì thư|thư từ|bao thư|ふうとう|はがき|envelope', 'Gỡ cửa sổ nhựa và băng keo|Buộc bằng dây, hoặc cho vào túi giấy rồi buộc miệng', { note: 'Giấy có thông tin cá nhân có thể bỏ rác cháy được.', inferred: true }),
  it('paper', 'paper', 'Hộp giày, hộp thuốc bằng giấy', '靴の箱・薬の箱', 'hộp giày|hộp thuốc|hộp quà|くつのはこ|shoe box', 'Ép phẳng|Buộc bằng dây', inf),

  it('plastic', 'plastic', 'Hộp sữa chua, hộp pudding', 'ヨーグルト・プリンの容器', 'hộp sữa chua|hũ sữa chua|hộp da ua|よーぐると|プリン|yogurt cup', WASH, { note: 'Hộp giấy thì bỏ rác cháy được.', inferred: true }),
  it('plastic', 'plastic', 'Hộp đậu phụ', '豆腐の容器', 'hộp đậu hũ|hộp tàu hũ|とうふ|tofu', WASH, inf),
  it('plastic', 'plastic', 'Ly nhựa trà sữa, cà phê', 'プラスチックカップ', 'ly trà sữa|cốc trà sữa|ly nhựa|cốc nhựa|ぷらかっぷ|タピオカ|plastic cup', 'Đổ hết nước, thức ăn thừa|' + WASH, { note: DIRTY, inferred: true }),
  it('plastic', 'plastic', 'Túi bánh mì, vỏ cơm nắm', 'パンの袋・おにぎりの包装', 'bao bánh mì|vỏ onigiri|ぱんのふくろ|おにぎり|bread bag', 'Rũ sạch vụn|Bỏ chung túi nhựa', inf),
  it('plastic', 'plastic', 'Bao gạo nhựa', '米袋', 'bao gạo|túi gạo|こめぶくろ|rice bag', 'Rũ sạch vụn|Bỏ chung túi nhựa', { note: 'Bao gạo bằng giấy thì bỏ giấy tái chế.', inferred: true }),
  it('plastic', 'plastic', 'Hộp dâu, hộp cà chua, túi lưới trái cây', '果物のパック・ネット', 'hộp trái cây|túi lưới|lưới hành|みかんのねっと|いちごパック|fruit box', WASH, inf),
  it('plastic', 'plastic', 'Tuýp kem đánh răng', '歯磨き粉のチューブ', 'kem đánh răng|vỏ kem đánh răng|はみがきこ|toothpaste', 'Dùng hết, tráng sạch|Bỏ chung túi nhựa', { note: DIRTY, inferred: true }),
  it('plastic', 'plastic', 'Lọ mỹ phẩm bằng nhựa', '化粧品のプラスチック容器', 'lọ kem nhựa|chai sữa rửa mặt|chai kem chống nắng|hộp phấn|日焼け止め|cosmetic bottle', 'Dùng hết, tráng sạch|Bỏ chung túi nhựa', { note: DIRTY, inferred: true }),
  it('plastic', 'plastic', 'Bìa hồ sơ nhựa', 'クリアファイル', 'bìa nhựa|file nhựa|bìa lá|くりあふぁいる|clear file', 'Lấy hết giấy ra|Bỏ chung túi nhựa', { note: 'Bìa còng có kim loại thì không bỏ vào nhựa.', inferred: true }),
  it('plastic', 'plastic', 'Bát đĩa nhựa', 'プラスチックの食器', 'chén nhựa|đĩa nhựa|bát nhựa|tô nhựa|ぷらすちっくのしょっき|plastic plate', WASH, inf),
  it('plastic', 'plastic', 'Chậu cây nhựa nhỏ', 'プラスチックの植木鉢', 'chậu hoa nhựa|bầu cây|うえきばち|plant pot', 'Đổ hết đất, rửa sạch|Bỏ chung túi nhựa', { note: OVER, inferred: true }),

  it('cans', 'cans', 'Chai nước mắm, nước tương thủy tinh', '調味料のびん', 'chai nước mắm|chai nước tương thủy tinh|chai giấm|lọ gia vị|hũ gia vị|しょうゆのびん|sauce bottle', 'Tháo nắp|Tráng sơ bên trong|Bỏ nhẹ tay vào container, mang túi về', { note: 'Chai đựng dầu thì bỏ rác không cháy.', inferred: true }),
  it('cans', 'cans', 'Chai nước tăng lực', '栄養ドリンクのびん', 'nước tăng lực|chai thuốc bổ|えいようどりんく|energy drink', 'Tháo nắp|Tráng sơ bên trong|Bỏ nhẹ tay vào container, mang túi về', inf),

  it('nonburn', 'gomi', 'Nắp kim loại', '金属のふた', 'nắp bia|nắp khoén|nắp hũ|おうかん|王冠|metal lid', METAL, inf),
  it('nonburn', 'gomi', 'Bình giữ nhiệt', '水筒・魔法びん', 'bình nước|phích nước|bình inox|すいとう|タンブラー|thermos', METAL, inf),
  it('nonburn', 'gomi', 'Dây điện, ổ cắm nối dài', '延長コード', 'dây nối dài|ổ điện|dây cáp|えんちょうこーど|ケーブル|extension cord', 'Cuộn gọn, buộc lại|Bỏ túi rác không cháy', inf),
  it('nonburn', 'gomi', 'Chuột máy tính, tai nghe có dây', 'マウス・有線イヤホン', 'chuột|tai nghe|まうす|イヤホン|mouse|earphones', NOBATT, { note: RECH, inferred: true }),
  it('nonburn', 'gomi', 'Điều khiển từ xa', 'リモコン', 'remote|đồ bấm|りもこん|remote control', NOBATT, inf),
  it('nonburn', 'gomi', 'Đồng hồ', '時計', 'đồng hồ treo tường|đồng hồ đeo tay|đồng hồ báo thức|とけい|腕時計|clock|watch', NOBATT, { note: 'Đồng hồ thông minh có pin sạc: mang đến điểm thu hồi.', inferred: true }),
  it('nonburn', 'gomi', 'Đèn pin', '懐中電灯', 'đèn pin cầm tay|かいちゅうでんとう|flashlight', NOBATT, { note: RECH, inferred: true }),
  it('nonburn', 'gomi', 'Cân nhà bếp, cân sức khỏe', 'はかり・体重計', 'cân|cân điện tử|cân bếp|たいじゅうけい|scale', NOBATT, { note: OVER, inferred: true }),
  it('nonburn', 'gomi', 'Lò nướng bánh mì, máy xay sinh tố', 'トースター・ミキサー', 'lò nướng|máy xay|máy pha cà phê|máy nướng bánh mì|とーすたー|みきさー|コーヒーメーカー|toaster|blender', 'Kiểm tra không có pin sạc bên trong|Bỏ túi rác không cháy', { note: OVER, inferred: true }),
  it('nonburn', 'gomi', 'Chậu cây bằng đất nung, sứ', '陶器の植木鉢', 'chậu sứ|chậu đất|とうきのうえきばち|clay pot', 'Đổ hết đất, rửa sạch|Bỏ túi rác không cháy', { note: OVER, inferred: true }),
  it('nonburn', 'gomi', 'Bình hoa', '花びん', 'lọ hoa|かびん|花瓶|vase', 'Đồ vỡ: bọc giấy, ghi 「キケン」|Bỏ túi rác không cháy', inf),
  it('nonburn', 'gomi', 'Búa, kìm, tua vít', '工具', 'dụng cụ|tuốc nơ vít|cờ lê|cưa|こうぐ|ドライバー|tools', 'Bọc đầu nhọn, ghi 「キケン」|Bỏ túi rác không cháy', { note: OVER, inferred: true }),
  it('nonburn', 'gomi', 'Ổ khóa, chìa khóa', '鍵・錠前', 'chìa khóa|khóa|かぎ|key|lock', METAL, inf),
  it('nonburn', 'gomi', 'Kính mắt', 'めがね', 'mắt kính|kính cận|kính râm|眼鏡|サングラス|glasses', METAL, inf),
  it('nonburn', 'gomi', 'Vung nồi, vỉ nướng', '鍋のふた・焼き網', 'nắp nồi|vung|vỉ nướng|lưới nướng|やきあみ|pot lid', METAL, { note: OVER, inferred: true }),

  it('drop', 'recharge', 'Đồng hồ thông minh, tay cầm chơi game', 'スマートウォッチ・ゲームコントローラー', 'smartwatch|apple watch|tay cầm|すまーとうぉっち|コントローラー|controller', RECHARGE, { danger: FIRE, inferred: true }),

  it('shop', 'gomi', 'Bình chữa cháy', '消火器', 'bình cứu hỏa|しょうかき|fire extinguisher', ASK, { danger: 'Không bỏ vào túi rác: bình có áp suất.', inferred: true }),
  it('shop', 'gomi', 'Lốp xe', 'タイヤ', 'vỏ xe|bánh xe|たいや|tire', ASK, inf),
  it('shop', 'gomi', 'Xe máy', 'バイク', 'mô tô|xe tay ga|ばいく|原付|motorcycle', ASK, inf),
  it('shop', 'gomi', 'Bình gas lớn', 'プロパンガスボンベ', 'bình gas nấu ăn|bình ga lớn|ぷろぱん|propane', ASK, { danger: 'Không bỏ vào túi rác: bình có áp suất.', inferred: true }),
  it('shop', 'gomi', 'Đất, cát, đá, gạch', '土・砂・石・ブロック', 'đất trồng cây|cát|đá|gạch|つち|すな|いし|soil', ASK, inf),

  it('sodai', 'sodai', 'Gương lớn', '姿見', 'gương đứng|gương soi|すがたみ|mirror', SODAI, { note: UNDER, inferred: true }),
  it('sodai', 'sodai', 'Sào phơi đồ, giàn phơi', '物干し竿・物干し台', 'cây phơi đồ|giàn phơi|ものほしざお|drying rack', SODAI, inf),
  it('sodai', 'sodai', 'Xe đẩy em bé, ghế ô tô trẻ em', 'ベビーカー・チャイルドシート', 'xe nôi|xe đẩy|べびーかー|stroller', SODAI, inf),
  it('sodai', 'sodai', 'Nôi, cũi em bé', 'ベビーベッド', 'nôi|cũi|べびーべっど|crib', SODAI, inf),
  it('sodai', 'sodai', 'Bàn sưởi kotatsu', 'こたつ', 'kotatsu|bàn kotatsu', SODAI, inf),
  it('sodai', 'sodai', 'Bếp ga', 'ガスコンロ', 'bếp gas|bếp|がすこんろ|gas stove', SODAI, { note: 'Tháo pin và bình ga trước.', inferred: true }),
  it('sodai', 'sodai', 'Máy lọc không khí, máy hút ẩm', '空気清浄機・除湿機', 'máy lọc khí|máy tạo ẩm|くうきせいじょうき|加湿器|じょしつき|air purifier', SODAI, { note: UNDERE, inferred: true }),
  it('sodai', 'sodai', 'Thang', '脚立・はしご', 'thang gấp|きゃたつ|ladder', SODAI, inf),
  it('sodai', 'sodai', 'Đàn guitar, đàn piano điện', 'ギター・電子ピアノ', 'guitar|đàn|piano|organ|ぎたー|キーボード楽器', SODAI, inf),
  it('sodai', 'sodai', 'Gậy golf, ván trượt', 'ゴルフクラブ・スキー板', 'gậy đánh golf|ván trượt tuyết|すきー|スノーボード|golf club', SODAI, inf),
  it('sodai', 'sodai', 'Thùng xốp lớn', '大きな発泡スチロール箱', 'thùng xốp|hộp xốp lớn|はっぽうすちろーる|foam box', SODAI, { note: 'Mảnh xốp có cạnh tối đa 30cm thì bỏ rác nhựa.', inferred: true }),
];
