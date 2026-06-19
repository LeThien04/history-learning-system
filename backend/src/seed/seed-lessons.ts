import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { User } from '../entities/user.entity';
import { Topic } from '../entities/topic.entity';
import { Lesson } from '../entities/lesson.entity';
import { LessonChunk } from '../entities/lesson-chunk.entity';
import { Quiz } from '../entities/quiz.entity';
import { Question } from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { Badge } from '../entities/badge.entity';
import { UserBadge } from '../entities/user-badge.entity';

dotenv.config();

const RESET = process.argv.includes('--reset');

type TopicSeed = {
  name: string;
  description: string;
  period: string;
  orderIndex: number;
};

type LessonSeed = {
  topicKey: string;
  title: string;
  slug: string;
  summary: string;
  linkVideos: string[];
  linkImages: string[];
  period: string;
  year: number;
  readingTime: number;
  orderIndex: number;
  context: string;
  developments: string;
  result: string;
  significance: string;
  figures: string;
};

const commonsFilePath = (filename: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}`;

const youtubeSearch = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
const commonsFilePaths = (...filenames: string[]) => filenames.map(commonsFilePath);
const youtubeSearches = (...queries: string[]) => queries.map(youtubeSearch);

function buildContent(l: LessonSeed): string {
  return [
    `## 1. Bối cảnh\n\n${l.context}`,
    `## 2. Diễn biến\n\n${l.developments}`,
    `## 3. Kết quả\n\n${l.result}`,
    `## 4. Ý nghĩa\n\n${l.significance}`,
    `## 5. Nhân vật liên quan\n\n${l.figures}`,
  ].join('\n\n');
}

const TOPICS: Record<string, TopicSeed> = {
  khangChienPhap: {
    name: 'Kháng chiến chống Pháp (1945–1954)',
    description:
      'Giai đoạn từ Cách mạng tháng Tám đến khi Hiệp định Genève được ký, kết thúc ách thống trị của thực dân Pháp tại Đông Dương.',
    period: '1945-1954',
    orderIndex: 1,
  },
  khangChienMy: {
    name: 'Kháng chiến chống Mỹ (1954–1975)',
    description:
      'Giai đoạn đấu tranh thống nhất đất nước từ sau Hiệp định Genève đến thắng lợi của Chiến dịch Hồ Chí Minh lịch sử.',
    period: '1954-1975',
    orderIndex: 2,
  },
};

const LESSONS: LessonSeed[] = [
  {
    topicKey: 'khangChienPhap',
    title: 'Cách mạng tháng Tám 1945',
    slug: 'cach-mang-thang-tam-1945',
    period: '1945-1954',
    year: 1945,
    readingTime: 18,
    orderIndex: 1,
    summary:
      'Cuộc tổng khởi nghĩa giành chính quyền trong cả nước từ ngày 14 đến 28/8/1945, đập tan ách thống trị của thực dân Pháp – phát xít Nhật, mở ra kỷ nguyên độc lập, tự do cho dân tộc Việt Nam.',
    linkVideos: youtubeSearches(
      'Cách mạng tháng Tám 1945 phim tài liệu',
      'Cách mạng tháng Tám 1945 tư liệu lịch sử',
      'Tổng khởi nghĩa tháng Tám 1945 VTV',
    ),
    linkImages: commonsFilePaths(
      'Mít tinh chào mừng Cách mạng Tháng Tám năm 1945 thành công tại Nhà hát Lớn Hà Nội.jpg',
      'Chào mừng Cách mạng Tháng Tám năm 1945 thành công tại Nhà hát Lớn Hà Nội.jpg',
      'Ngày 28-08-1945, Đoàn giải phóng quân ở Việt Bắc về duyệt binh ở quảng trường Nhà hát Lớn - Hà Nội.jpg',
      'Quân lệnh số 1 của Ủy ban Khởi nghĩa toàn quốc, ngày 13-08-1945.jpg',
    ),
    context:
      'Đầu năm 1945, Chiến tranh thế giới thứ hai bước vào giai đoạn kết thúc. Tại châu Âu, phát xít Đức đầu hàng Đồng minh ngày 9/5/1945. Tại châu Á – Thái Bình Dương, Mỹ ném hai quả bom nguyên tử xuống Hi-rô-si-ma (6/8) và Na-ga-sa-ki (9/8), Liên Xô tuyên chiến và đánh bại đạo quân Quan Đông của Nhật. Ngày 15/8/1945, Nhật hoàng tuyên bố đầu hàng vô điều kiện. Quân Nhật ở Đông Dương hoang mang, tê liệt; chính phủ Trần Trọng Kim do Nhật dựng lên rệu rã, tạo nên một khoảng trống quyền lực – "thời cơ ngàn năm có một".\n\n' +
      'Trong nước, đêm 9/3/1945, Nhật đảo chính Pháp, độc chiếm Đông Dương. Ngày 12/3/1945, Ban Thường vụ Trung ương Đảng ra Chỉ thị lịch sử "Nhật – Pháp bắn nhau và hành động của chúng ta", xác định kẻ thù chính trước mắt là phát xít Nhật, phát động cao trào "Kháng Nhật, cứu nước". Từ tháng 3 đến tháng 8/1945, phong trào phá kho thóc cứu đói cứu hơn 2 triệu đồng bào, các khu căn cứ địa du kích phát triển, lực lượng vũ trang được thống nhất thành Việt Nam Giải phóng quân (15/5/1945). Tháng 6/1945, Khu giải phóng Việt Bắc gồm 6 tỉnh được thành lập, trở thành hình ảnh thu nhỏ của nước Việt Nam mới.',
    developments:
      'Ngày 13/8/1945, ngay khi nhận tin Nhật sắp đầu hàng, Trung ương Đảng và Tổng bộ Việt Minh thành lập Ủy ban Khởi nghĩa toàn quốc, ban hành Quân lệnh số 1, chính thức phát lệnh Tổng khởi nghĩa.\n\n' +
      'Từ ngày 14 đến 15/8/1945, Hội nghị toàn quốc của Đảng họp tại Tân Trào (Tuyên Quang) quyết định phát động toàn dân Tổng khởi nghĩa với phương châm: tập trung – thống nhất – kịp thời. Ngày 16/8/1945, Đại hội Quốc dân họp tại Tân Trào, tán thành chủ trương Tổng khởi nghĩa, cử Ủy ban Dân tộc giải phóng Việt Nam do Hồ Chí Minh làm Chủ tịch, quyết định Quốc kỳ là cờ đỏ sao vàng, Quốc ca là "Tiến quân ca".\n\n' +
      'Cuộc Tổng khởi nghĩa diễn ra trên cả nước:\n' +
      '- **Khởi nghĩa ở Hà Nội (19/8/1945):** Sáng 19/8, hàng chục vạn nhân dân Thủ đô tập trung tại Quảng trường Nhà hát Lớn, sau đó chia thành nhiều đoàn đi chiếm Phủ Khâm sai, Tòa Thị chính, Sở Cảnh sát, Trại Bảo an binh. Khởi nghĩa thắng lợi hoàn toàn ngay trong ngày, có ảnh hưởng quyết định đến phong trào cả nước.\n' +
      '- **Khởi nghĩa ở Huế (23/8/1945):** Hàng vạn nhân dân Huế và các huyện lân cận biểu tình thị uy, chiếm các công sở. Ngày 30/8/1945, tại Ngọ Môn, vua Bảo Đại đọc Chiếu thoái vị, trao ấn kiếm cho đại diện Chính phủ lâm thời, chấm dứt chế độ phong kiến tồn tại hàng nghìn năm.\n' +
      '- **Khởi nghĩa ở Sài Gòn (25/8/1945):** Hơn 1 triệu nhân dân Sài Gòn – Chợ Lớn – Gia Định và các tỉnh lân cận biểu tình tuần hành chiếm các công sở, dinh Khâm sai. Khởi nghĩa giành chính quyền thắng lợi nhanh chóng tại Nam Bộ.\n\n' +
      'Đến ngày 28/8/1945, Đồng Nai Thượng và Hà Tiên là hai địa phương cuối cùng giành được chính quyền. Tổng khởi nghĩa kết thúc thắng lợi trong cả nước chỉ sau 15 ngày.',
    result:
      'Chỉ trong 15 ngày (14 – 28/8/1945), cuộc Tổng khởi nghĩa đã thành công trên cả nước. Cụ thể:\n' +
      '- Đập tan ách thống trị 80 năm của thực dân Pháp và 5 năm của phát xít Nhật.\n' +
      '- Lật đổ chế độ phong kiến tồn tại hàng nghìn năm (vua Bảo Đại thoái vị ngày 30/8/1945).\n' +
      '- Chính quyền cách mạng được thiết lập từ Trung ương đến địa phương trên toàn bộ lãnh thổ Việt Nam.\n' +
      '- Tạo điều kiện trực tiếp cho việc khai sinh nước Việt Nam Dân chủ Cộng hòa ngày 2/9/1945.\n' +
      '- Cách mạng diễn ra tương đối ít đổ máu so với các cuộc cách mạng giải phóng dân tộc khác trên thế giới.',
    significance:
      '**Đối với dân tộc:**\n' +
      '- Mở ra một kỷ nguyên mới – kỷ nguyên độc lập, tự do, gắn liền với chủ nghĩa xã hội.\n' +
      '- Từ thân phận nô lệ, nhân dân Việt Nam trở thành người làm chủ đất nước, làm chủ vận mệnh của mình.\n' +
      '- Đảng Cộng sản Đông Dương từ một đảng hoạt động bí mật trở thành đảng cầm quyền.\n' +
      '- Là thắng lợi đầu tiên trong thời đại mới của một dân tộc nhược tiểu tự giải phóng khỏi ách thực dân.\n\n' +
      '**Đối với thế giới:**\n' +
      '- Cổ vũ mạnh mẽ phong trào giải phóng dân tộc của các nước thuộc địa và phụ thuộc, đặc biệt ở châu Á, châu Phi và Mỹ La-tinh.\n' +
      '- Việt Nam trở thành nước thuộc địa đầu tiên giành được độc lập sau Chiến tranh thế giới thứ hai, mở đầu cho làn sóng giải phóng dân tộc trên phạm vi toàn thế giới.\n' +
      '- Góp phần làm suy yếu chủ nghĩa đế quốc, củng cố hệ thống XHCN đang hình thành.',
    figures:
      '- **Chủ tịch Hồ Chí Minh (1890 – 1969):** Lãnh tụ tối cao của Đảng và Mặt trận Việt Minh, người trực tiếp ra Quân lệnh số 1 phát động Tổng khởi nghĩa và chủ trì Đại hội Quốc dân Tân Trào. Sau cách mạng, làm Chủ tịch Chính phủ lâm thời nước Việt Nam Dân chủ Cộng hòa.\n' +
      '- **Trường Chinh (Đặng Xuân Khu, 1907 – 1988):** Tổng Bí thư Đảng Cộng sản Đông Dương từ 1941, người trực tiếp soạn thảo và ký Chỉ thị "Nhật – Pháp bắn nhau và hành động của chúng ta" (12/3/1945).\n' +
      '- **Võ Nguyên Giáp (1911 – 2013):** Ủy viên Ủy ban Khởi nghĩa toàn quốc, chỉ huy đơn vị Giải phóng quân từ Tân Trào tiến về giải phóng thị xã Thái Nguyên (16/8/1945).\n' +
      '- **Phạm Văn Đồng (1906 – 2000):** Thành viên Ủy ban Dân tộc giải phóng, sau là Phó Chủ tịch Chính phủ.\n' +
      '- **Trần Huy Liệu (1901 – 1969):** Trưởng đoàn đại diện Chính phủ lâm thời nhận ấn kiếm thoái vị của vua Bảo Đại tại Huế ngày 30/8/1945.\n' +
      '- **Bảo Đại (Nguyễn Phúc Vĩnh Thụy, 1913 – 1997):** Vị vua cuối cùng của triều Nguyễn và của chế độ phong kiến Việt Nam, thoái vị ngày 30/8/1945 với tuyên bố: "Thà làm dân một nước độc lập còn hơn làm vua một nước nô lệ".',
  },
  {
    topicKey: 'khangChienPhap',
    title: 'Nước Việt Nam Dân chủ Cộng hòa ra đời',
    slug: 'nuoc-vndcch-ra-doi-1945',
    period: '1945-1954',
    year: 1945,
    readingTime: 18,
    orderIndex: 2,
    summary:
      'Ngày 2/9/1945, tại Quảng trường Ba Đình, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa – Nhà nước công nông đầu tiên ở Đông Nam Á; sau đó chính quyền non trẻ phải đối phó với muôn vàn khó khăn để giữ vững thành quả cách mạng.',
    linkVideos: youtubeSearches(
      'Tuyên ngôn Độc lập 2/9/1945 phim tư liệu',
      'Hồ Chí Minh đọc Tuyên ngôn Độc lập 1945 tư liệu',
      'Nước Việt Nam Dân chủ Cộng hòa ra đời phim tài liệu',
    ),
    linkImages: commonsFilePaths(
      'Ba Dinh Square September 2nd, 1945.jpg',
      "Président Ho-chi-Minh lit la Proclamation-d'indépendance sur la place Ba-dinh le 2nd Sep 1945.jpg",
      'Toàn cảnh lễ đài tại Quảng trường Ba Đình - Hà Nội, ngày 02-09-1945.jpg',
      'Ho Chi Minh and Vo Nguyen Giap (1945).jpg',
    ),
    context:
      'Sau khi Tổng khởi nghĩa thắng lợi tại Hà Nội (19/8) và lan rộng cả nước, ngày 25/8/1945 Chủ tịch Hồ Chí Minh từ Tân Trào về đến Hà Nội. Trong những ngày 28 – 30/8/1945, tại căn nhà số 48 Hàng Ngang, Người tự tay soạn thảo bản Tuyên ngôn Độc lập, đồng thời cùng Trung ương Đảng và Tổng bộ Việt Minh chuẩn bị cho buổi lễ trọng đại.\n\n' +
      'Ngày 27/8/1945, Ủy ban Dân tộc giải phóng được cải tổ thành Chính phủ lâm thời nước Việt Nam Dân chủ Cộng hòa do Hồ Chí Minh làm Chủ tịch. Lần đầu tiên trong lịch sử, Việt Nam có một chính phủ thật sự của nhân dân, do nhân dân và vì nhân dân.\n\n' +
      'Tuy nhiên, ngay khi ra đời, nước Việt Nam Dân chủ Cộng hòa đã ở trong tình thế hiểm nghèo "ngàn cân treo sợi tóc": 20 vạn quân Tưởng kéo vào miền Bắc; hơn 1 vạn quân Anh và quân Pháp ở miền Nam; 6 vạn quân Nhật chờ giải giáp; ngân khố trống rỗng; nạn đói cướp đi 2 triệu sinh mạng cuối 1944 – đầu 1945 còn nguy cơ tái diễn; hơn 90% dân số mù chữ.',
    developments:
      '**Lễ Tuyên ngôn Độc lập (2/9/1945):** Chiều 2/9/1945, tại Quảng trường Ba Đình (Hà Nội), trước hàng chục vạn đồng bào, Chủ tịch Hồ Chí Minh thay mặt Chính phủ lâm thời trịnh trọng đọc bản Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa. Bản Tuyên ngôn mở đầu bằng việc trích dẫn Tuyên ngôn Độc lập của Hoa Kỳ (1776) và Tuyên ngôn Nhân quyền – Dân quyền của Cách mạng Pháp (1791), vạch trần tội ác của thực dân Pháp suốt 80 năm, tố cáo phát xít Nhật, và kết thúc bằng lời tuyên bố: "Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do, độc lập".\n\n' +
      '**Xây dựng chính quyền:**\n' +
      '- Ngày 6/1/1946, hơn 90% cử tri cả nước đi bầu cử Quốc hội khóa I, bầu được 333 đại biểu.\n' +
      '- Tháng 3/1946, Quốc hội họp phiên đầu tiên, thành lập Chính phủ liên hiệp kháng chiến do Hồ Chí Minh làm Chủ tịch.\n' +
      '- Ngày 9/11/1946, Quốc hội thông qua bản Hiến pháp đầu tiên.\n\n' +
      '**Giải quyết khó khăn trong nước:**\n' +
      '- *Giặc đói:* Phong trào "Hũ gạo cứu đói", "Ngày đồng tâm" lan rộng; phát động tăng gia sản xuất. Đến đầu 1946, nạn đói cơ bản bị đẩy lùi.\n' +
      '- *Giặc dốt:* Ngày 8/9/1945, Sắc lệnh thành lập Nha Bình dân học vụ. Trong một năm, gần 76.000 lớp học mở ra, hơn 2,5 triệu người thoát nạn mù chữ.\n' +
      '- *Khó khăn tài chính:* "Tuần lễ vàng" thu được 370 kg vàng và 20 triệu đồng; phát hành tiền Việt Nam (đồng bạc "Cụ Hồ") từ 31/1/1946.\n\n' +
      '**Đối phó ngoại xâm và nội phản:**\n' +
      '- Với quân Tưởng và tay sai ở miền Bắc: nhân nhượng có nguyên tắc (nhường 70 ghế Quốc hội cho Việt Quốc, Việt Cách, 4 ghế bộ trưởng); kiên quyết trấn áp phá hoại (vụ án Ôn Như Hầu, 7/1946).\n' +
      '- Với Pháp ở Nam Bộ: phát động "Nam Bộ kháng chiến" từ đêm 23/9/1945.\n' +
      '- Hiệp định Sơ bộ 6/3/1946 và Tạm ước 14/9/1946: "hòa với Pháp để đuổi Tưởng", đẩy được 20 vạn quân Tưởng về nước.',
    result:
      '- Nước Việt Nam Dân chủ Cộng hòa chính thức ra đời ngày 2/9/1945 – Nhà nước công nông đầu tiên ở Đông Nam Á.\n' +
      '- Đến cuối năm 1946, ta đã xây dựng được hệ thống chính quyền cách mạng từ Trung ương đến địa phương trên cả nước, có Quốc hội và Hiến pháp dân chủ.\n' +
      '- Nạn đói cơ bản được đẩy lùi; hơn 2,5 triệu người thoát nạn mù chữ chỉ trong một năm.\n' +
      '- Tài chính được củng cố qua "Tuần lễ vàng" và phát hành tiền Việt Nam.\n' +
      '- Đẩy được 20 vạn quân Tưởng về nước; có thêm thời gian hòa bình quý báu để chuẩn bị kháng chiến lâu dài chống Pháp.\n' +
      '- Vận mệnh dân tộc đã vượt qua được tình thế "ngàn cân treo sợi tóc", thành quả của Cách mạng tháng Tám được bảo vệ.',
    significance:
      '**Đối với dân tộc:**\n' +
      '- Sự ra đời của nước Việt Nam Dân chủ Cộng hòa đánh dấu lần đầu tiên trong lịch sử, một nước thuộc địa nhỏ tự giải phóng khỏi ách đế quốc.\n' +
      '- Tuyên ngôn Độc lập là văn kiện lịch sử có giá trị pháp lý quốc tế, khẳng định trước thế giới chủ quyền và độc lập của nước Việt Nam mới.\n' +
      '- Mở đầu kỷ nguyên độc lập dân tộc gắn liền với chủ nghĩa xã hội ở Việt Nam.\n' +
      '- Tạo cơ sở pháp lý và chính trị cho cuộc kháng chiến trường kỳ sau này.\n\n' +
      '**Đối với thế giới:**\n' +
      '- Là một trong những bản tuyên ngôn độc lập tiêu biểu nhất của thế kỷ XX.\n' +
      '- Cổ vũ mạnh mẽ phong trào giải phóng dân tộc trên thế giới sau Chiến tranh thế giới thứ hai.\n' +
      '- Thực tiễn bảo vệ chính quyền non trẻ của Việt Nam là bài học quý cho các phong trào cách mạng ở các nước thuộc địa cũ.',
    figures:
      '- **Hồ Chí Minh (1890 – 1969):** Người soạn thảo bản Tuyên ngôn Độc lập tại số 48 Hàng Ngang, đọc Tuyên ngôn tại Quảng trường Ba Đình ngày 2/9/1945. Chủ tịch Chính phủ lâm thời và là Chủ tịch nước đầu tiên của nước Việt Nam Dân chủ Cộng hòa.\n' +
      '- **Võ Nguyên Giáp (1911 – 2013):** Bộ trưởng Bộ Nội vụ trong Chính phủ lâm thời, sau là Bộ trưởng Bộ Quốc phòng kiêm Tổng Chỉ huy Quân đội nhân dân Việt Nam.\n' +
      '- **Phạm Văn Đồng (1906 – 2000):** Bộ trưởng Bộ Tài chính trong Chính phủ lâm thời, người trực tiếp chỉ đạo "Tuần lễ vàng".\n' +
      '- **Trần Huy Liệu (1901 – 1969):** Bộ trưởng Bộ Thông tin Tuyên truyền trong Chính phủ lâm thời.\n' +
      '- **Nguyễn Văn Tố (1889 – 1947):** Bộ trưởng Bộ Cứu tế Xã hội, người được giao chủ trì phong trào diệt giặc đói, sau là Trưởng ban Thường trực Quốc hội khóa I.\n' +
      '- **Vũ Đình Hòe (1912 – 2011):** Bộ trưởng Bộ Quốc gia Giáo dục, người ký Sắc lệnh thành lập Nha Bình dân học vụ ngày 8/9/1945.\n' +
      '- **Lư Hán và Tiêu Văn:** Tướng Tưởng Giới Thạch chỉ huy quân Tưởng vào miền Bắc giải giáp quân Nhật, đối tượng đấu tranh ngoại giao của ta.\n' +
      '- **J. Sainteny:** Đại diện Chính phủ Pháp ký Hiệp định Sơ bộ 6/3/1946 với phía Việt Nam.',
  },
  {
    topicKey: 'khangChienPhap',
    title: 'Toàn quốc kháng chiến 1946',
    slug: 'toan-quoc-khang-chien-1946',
    period: '1945-1954',
    year: 1946,
    readingTime: 16,
    orderIndex: 3,
    summary:
      'Trước dã tâm xâm lược của thực dân Pháp, đêm 19/12/1946, Chủ tịch Hồ Chí Minh ra "Lời kêu gọi Toàn quốc kháng chiến", phát động nhân dân cả nước bước vào cuộc kháng chiến trường kỳ 9 năm.',
    linkVideos: youtubeSearches(
      'Toàn quốc kháng chiến 1946 phim tài liệu',
      'Lời kêu gọi toàn quốc kháng chiến 19/12/1946',
      'Hà Nội 60 ngày đêm khói lửa tư liệu',
    ),
    linkImages: commonsFilePaths(
      'Pháo-đài Láng, nơi bắn phát pháo-lệnh mở-đầu Toàn-quốc Kháng-chiến 1946.jpg',
      'Appeal for National Resistance by Ho-chi-Minh on 19 Dec 1946.jpg',
      'Hanoi guards in 1946.jpg',
      "Partisans Vietminh lors de l'insurrection de Hanoï en décembre 1946.jpg",
    ),
    context:
      'Sau khi ký Hiệp định Sơ bộ (6/3/1946) và Tạm ước (14/9/1946), thực dân Pháp không thi hành nghiêm chỉnh mà liên tục bội ước nhằm khôi phục ách thống trị trên toàn cõi Việt Nam:\n' +
      '- Tại Nam Bộ và Nam Trung Bộ, Pháp tiến hành "bình định", lập "Chính phủ Nam Kỳ tự trị" (6/1946) nhằm tách Nam Bộ khỏi Việt Nam.\n' +
      '- Tại Bắc Bộ: Tháng 11/1946, Pháp khiêu khích và đánh chiếm Hải Phòng, Lạng Sơn (20 – 22/11), gây ra vụ thảm sát đẫm máu hàng nghìn dân thường tại Hải Phòng.\n' +
      '- Tại Hà Nội: Từ đầu tháng 12/1946, Pháp liên tiếp gây hấn ở phố Hàng Bún, Yên Ninh.\n' +
      '- Ngày 18 và 19/12/1946, Pháp gửi tối hậu thư đòi tước vũ khí lực lượng tự vệ Thủ đô, đòi giao quyền kiểm soát Thủ đô, nếu không sẽ hành động vào sáng 20/12/1946.\n\n' +
      'Mọi nỗ lực hòa bình của ta đã không còn tác dụng. Đảng và Chủ tịch Hồ Chí Minh nhận định: tiếp tục nhân nhượng sẽ dẫn đến mất nước, làm nô lệ; phải đứng dậy cầm vũ khí bảo vệ độc lập, tự do.',
    developments:
      '**Hội nghị Vạn Phúc (18 – 19/12/1946):** Ban Thường vụ Trung ương Đảng họp mở rộng tại làng Vạn Phúc (Hà Đông) do Chủ tịch Hồ Chí Minh chủ trì, quyết định phát động toàn quốc kháng chiến chống thực dân Pháp xâm lược, chấm dứt giai đoạn hòa hoãn.\n\n' +
      '**Đêm 19/12/1946 – Mở màn kháng chiến:** 20 giờ ngày 19/12/1946, công nhân Nhà máy điện Yên Phụ phá máy, đèn điện toàn thành phố Hà Nội phụt tắt – tín hiệu mở đầu kháng chiến. Pháo đài Láng và các đơn vị Vệ quốc đoàn đồng loạt nổ súng. Sáng 20/12/1946, từ Đài Tiếng nói Việt Nam, nhân dân cả nước nghe **"Lời kêu gọi Toàn quốc kháng chiến"** của Chủ tịch Hồ Chí Minh:\n\n' +
      '> "Chúng ta thà hy sinh tất cả, chứ nhất định không chịu mất nước, nhất định không chịu làm nô lệ. Hỡi đồng bào! Chúng ta phải đứng lên!"\n\n' +
      '**Đường lối kháng chiến** thể hiện qua ba văn kiện: Chỉ thị "Toàn dân kháng chiến" (12/12/1946), "Lời kêu gọi Toàn quốc kháng chiến" (19/12/1946) và tác phẩm "Kháng chiến nhất định thắng lợi" của Trường Chinh (9/1947). Nội dung cơ bản: **toàn dân – toàn diện – trường kỳ – tự lực cánh sinh và tranh thủ ủng hộ quốc tế**.\n\n' +
      '**Cuộc chiến đấu ở các đô thị (12/1946 – 2/1947):**\n' +
      '- *Tại Hà Nội:* Trung đoàn Thủ đô được thành lập 6/1/1947 với tinh thần "Quyết tử để Tổ quốc quyết sinh". Suốt 60 ngày đêm (19/12/1946 – 17/2/1947), Trung đoàn giam chân địch trong thành phố, sau đó bí mật rút khỏi Hà Nội an toàn.\n' +
      '- *Nam Định:* Bao vây địch suốt 3 tháng.\n' +
      '- *Huế:* Chiến đấu trong nội thành 50 ngày đêm.\n' +
      '- *Đà Nẵng, Vinh, Bắc Giang…:* Quân và dân đều anh dũng giam chân, tiêu hao địch.\n\n' +
      '**Chuẩn bị cho kháng chiến lâu dài:** Di chuyển gần 4 vạn tấn máy móc, nguyên liệu lên Việt Bắc; thực hiện "tiêu thổ kháng chiến"; xây dựng lực lượng vũ trang và nền kinh tế kháng chiến.',
    result:
      '- Phát động được cuộc kháng chiến toàn quốc với sự hưởng ứng nhiệt liệt của toàn dân tộc.\n' +
      '- Trung đoàn Thủ đô đã hoàn thành xuất sắc nhiệm vụ giam chân địch 60 ngày đêm, bảo toàn lực lượng rút an toàn ra ngoài.\n' +
      '- Bảo vệ an toàn việc di chuyển cơ quan đầu não Đảng, Chính phủ, Quốc hội cùng các nhà máy, kho tàng lên căn cứ địa Việt Bắc.\n' +
      '- Làm thất bại âm mưu "đánh nhanh, thắng nhanh" và đánh chiếm toàn bộ Việt Nam ngay trong mùa đông 1946 – 1947 của thực dân Pháp.\n' +
      '- Tạo điều kiện cho cả nước chuyển vào kháng chiến lâu dài với thế trận đã được chuẩn bị.\n' +
      '- Xác lập đường lối kháng chiến đúng đắn làm kim chỉ nam cho 9 năm trường kỳ tiếp theo.',
    significance:
      '**Đối với cuộc kháng chiến chống Pháp:**\n' +
      '- Mở đầu thời kỳ cả dân tộc Việt Nam tiến hành cuộc kháng chiến trường kỳ, toàn dân, toàn diện chống thực dân Pháp xâm lược lần thứ hai.\n' +
      '- Thể hiện quyết tâm sắt đá bảo vệ độc lập, tự do của dân tộc; là sự lựa chọn duy nhất đúng đắn của Đảng và Chủ tịch Hồ Chí Minh trước dã tâm xâm lược của Pháp.\n' +
      '- Đường lối kháng chiến "toàn dân – toàn diện – trường kỳ – tự lực cánh sinh" được hình thành đầy đủ, trở thành cơ sở chiến lược cho cả cuộc kháng chiến.\n\n' +
      '**Giá trị tinh thần và lịch sử:**\n' +
      '- "Lời kêu gọi Toàn quốc kháng chiến" trở thành bản hùng ca thiêng liêng, kim chỉ nam cho cả cuộc kháng chiến 9 năm.\n' +
      '- Phát huy truyền thống yêu nước và tinh thần đoàn kết dân tộc, tạo nên sức mạnh tổng hợp.\n' +
      '- Là nguồn cảm hứng cho các thế hệ Việt Nam mai sau, đặc biệt trong cuộc kháng chiến chống Mỹ.\n' +
      '- Khẳng định nguyên tắc cốt lõi: dân tộc Việt Nam quyết không khuất phục trước bất kỳ thế lực xâm lược nào.',
    figures:
      '- **Hồ Chí Minh (1890 – 1969):** Chủ tịch nước, người ra "Lời kêu gọi Toàn quốc kháng chiến" lịch sử đêm 19/12/1946.\n' +
      '- **Trường Chinh (1907 – 1988):** Tổng Bí thư Đảng, người chủ trì Hội nghị Vạn Phúc và soạn thảo Chỉ thị "Toàn dân kháng chiến" (12/12/1946); tác giả "Kháng chiến nhất định thắng lợi" (1947) – tác phẩm lý luận quan trọng về đường lối kháng chiến.\n' +
      '- **Võ Nguyên Giáp (1911 – 2013):** Bộ trưởng Bộ Quốc phòng, Tổng Chỉ huy Quân đội nhân dân Việt Nam, người trực tiếp chỉ đạo cuộc chiến đấu ở các đô thị.\n' +
      '- **Vương Thừa Vũ (1910 – 1980):** Chỉ huy trưởng Mặt trận Hà Nội, sau là Tư lệnh Trung đoàn Thủ đô – đơn vị làm nên kỳ tích 60 ngày đêm giam chân địch trong Thủ đô.\n' +
      '- **Nguyễn Văn Trân (1917 – 2018):** Bí thư Thành ủy Hà Nội thời điểm kháng chiến toàn quốc.\n' +
      '- **Émile Bollaert:** Cao ủy Pháp ở Đông Dương từ 3/1947, người trực tiếp chỉ đạo cuộc xâm lược lần thứ hai.\n' +
      '- **Jean-Étienne Valluy:** Tổng Chỉ huy quân đội viễn chinh Pháp ở Đông Dương 1946 – 1948, người chỉ đạo tấn công Hải Phòng và Hà Nội cuối 1946.',
  },
  {
    topicKey: 'khangChienPhap',
    title: 'Chiến dịch Việt Bắc Thu – Đông 1947',
    slug: 'chien-dich-viet-bac-1947',
    period: '1945-1954',
    year: 1947,
    readingTime: 16,
    orderIndex: 4,
    summary:
      'Quân và dân ta đánh bại cuộc tiến công quy mô lớn của Pháp lên căn cứ địa Việt Bắc Thu – Đông 1947, bảo toàn cơ quan đầu não và bộ đội chủ lực, làm phá sản hoàn toàn chiến lược "đánh nhanh, thắng nhanh" của thực dân Pháp.',
    linkVideos: youtubeSearches(
      'Chiến dịch Việt Bắc Thu Đông 1947 phim tài liệu',
      'Chiến thắng Việt Bắc 1947 tư liệu',
      'Operation Lea 1947 Vietnam documentary',
    ),
    linkImages: commonsFilePaths(
      'Map tonkin autumn 1947.jpg',
      '20th Century Wars for Vietnamese Independence (9735481756).jpg',
      "InSignes pris lors de l'opération Léa 1947 05732.jpg",
    ),
    context:
      'Sau khi cuộc chiến đấu ở các đô thị kết thúc và quân ta rút lên căn cứ địa Việt Bắc, thực dân Pháp càng nhận thấy không thể "đánh nhanh, thắng nhanh" trên chiến trường rừng núi. Tháng 3/1947, Bô-la-éc (Émile Bollaert) được cử sang làm Cao ủy Pháp ở Đông Dương, thực hiện kế hoạch tiến công Việt Bắc nhằm:\n' +
      '- Tiêu diệt cơ quan đầu não kháng chiến (Trung ương Đảng, Chính phủ, Bộ Tổng Tư lệnh) và bộ đội chủ lực ta.\n' +
      '- Khóa chặt biên giới Việt – Trung, cô lập căn cứ địa Việt Bắc với bên ngoài.\n' +
      '- Triệt phá nguồn cung cấp, nhanh chóng kết thúc chiến tranh trong vòng 6 tháng đến 1 năm.\n\n' +
      'Đến giữa năm 1947, ta đã hoàn thành cơ bản việc di chuyển cơ quan, kho tàng lên Việt Bắc. Bộ đội chủ lực được củng cố, dân quân du kích phát triển. Đảng và Bác Hồ chủ trương: "Phải phá tan cuộc tấn công mùa Đông của giặc Pháp".',
    developments:
      '**Quân Pháp tiến công 3 cánh (7/10/1947):** Pháp huy động hơn 12.000 quân tinh nhuệ, gồm cả lính dù, lính lê dương, có máy bay và tàu chiến yểm trợ, chia thành 3 cánh hợp vây Việt Bắc:\n' +
      '- *Cánh nhảy dù:* Sáng 7/10/1947, hơn 1.000 lính dù do trung tá Sauvagnac chỉ huy nhảy xuống chiếm Bắc Kạn, Chợ Mới, Chợ Đồn nhằm chụp bắt cơ quan đầu não ta.\n' +
      '- *Cánh đường bộ:* Cùng ngày, quân Pháp từ Lạng Sơn theo Đường số 4 đánh lên Cao Bằng rồi vòng xuống Bắc Kạn.\n' +
      '- *Cánh đường thủy:* Ngày 9/10/1947, một binh đoàn từ Hà Nội ngược sông Hồng, sông Lô, sông Gâm lên Tuyên Quang, Chiêm Hóa.\n\n' +
      '**Quân và dân ta phản công:** Ngay sau khi địch nhảy dù, Trung ương Đảng ra Chỉ thị "Phải phá tan cuộc tấn công mùa Đông của giặc Pháp". Quân ta phản công trên cả 3 hướng:\n' +
      '- *Bao vây địch ở Bắc Kạn, Chợ Mới, Chợ Đồn:* Liên tục tập kích, không cho địch liên lạc, tiếp tế, buộc địch rút khỏi Chợ Đồn (11/1947) và rút dần khỏi Bắc Kạn.\n' +
      '- *Mặt trận đường số 4 (hướng Đông):* Trận đèo Bông Lau (30/10/1947) – Tiểu đoàn 374 phục kích đoàn xe cơ giới địch, phá hủy 27 xe, diệt và bắt sống hơn 240 tên. Các trận Bản Sao, Lũng Phầy, Bố Củng – Lũng Vài tiếp tục tiêu hao địch, mở ra phong trào "đường số 4 rực lửa".\n' +
      '- *Mặt trận sông Lô (hướng Tây):* Trận Đoan Hùng (24/10/1947) bắn chìm và bắn cháy 5 tàu chiến, diệt hơn 300 quân; trận Khe Lau (10/11/1947) bắn chìm 2 tàu chiến, diệt 400 quân. Sông Lô trở thành "mồ chôn" tàu chiến Pháp, nguồn cảm hứng cho "Trường ca Sông Lô" của Văn Cao.\n\n' +
      '**Kết thúc chiến dịch:** Đến ngày 19/12/1947, sau hơn 2 tháng tiến công không đạt mục tiêu, lại bị tiêu hao nặng nề, đại bộ phận quân Pháp phải rút khỏi Việt Bắc.',
    result:
      '- Loại khỏi vòng chiến đấu hơn 6.000 quân địch (trong tổng số 12.000 quân tham chiến).\n' +
      '- Bắn rơi 16 máy bay, bắn chìm 11 tàu chiến và ca-nô.\n' +
      '- Phá hủy hàng trăm xe quân sự, thu nhiều vũ khí, quân trang quân dụng.\n' +
      '- Bảo toàn được cơ quan đầu não kháng chiến (Trung ương Đảng, Chính phủ, Bộ Tổng Tư lệnh) và đại bộ phận bộ đội chủ lực.\n' +
      '- Giữ vững căn cứ địa Việt Bắc – "Thủ đô gió ngàn" của cuộc kháng chiến.\n' +
      '- Mở rộng và củng cố vùng giải phóng, tăng cường sự ủng hộ của nhân dân các dân tộc Việt Bắc với cách mạng.',
    significance:
      '**Về chiến lược:**\n' +
      '- Đánh bại hoàn toàn chiến lược "đánh nhanh, thắng nhanh" của Pháp, buộc chúng phải chuyển sang chiến lược "đánh lâu dài" – chiến lược mà Pháp không có lợi thế.\n' +
      '- Là chiến thắng quân sự có ý nghĩa chiến lược đầu tiên của ta trong cuộc kháng chiến chống Pháp, mở ra thời kỳ ta giành quyền chủ động đánh địch.\n\n' +
      '**Về tinh thần và chính trị:**\n' +
      '- Tạo niềm tin vững chắc cho toàn Đảng, toàn quân, toàn dân vào thắng lợi cuối cùng của cuộc kháng chiến.\n' +
      '- Củng cố căn cứ địa Việt Bắc thành chỗ dựa vững chắc của Trung ương Đảng, Chính phủ và toàn dân tộc trong suốt cuộc kháng chiến.\n' +
      '- Khẳng định tính đúng đắn của đường lối "toàn dân – toàn diện – trường kỳ".\n\n' +
      '**Về nghệ thuật quân sự:**\n' +
      '- Là tiền đề cho những thắng lợi lớn hơn ở Biên giới (1950), Đông – Xuân 1953 – 1954 và Điện Biên Phủ (1954).\n' +
      '- Khẳng định nghệ thuật chiến tranh nhân dân: phục kích – tập kích, đánh tiêu hao, phá vận tải địch.',
    figures:
      '- **Hồ Chí Minh (1890 – 1969):** Chủ tịch nước, người ra Chỉ thị "Phải phá tan cuộc tấn công mùa Đông của giặc Pháp".\n' +
      '- **Võ Nguyên Giáp (1911 – 2013):** Tổng Chỉ huy chiến dịch, trực tiếp chỉ đạo các mặt trận phản công.\n' +
      '- **Hoàng Văn Thái (1915 – 1986):** Tổng Tham mưu trưởng Quân đội nhân dân Việt Nam, tham gia chỉ đạo chiến dịch.\n' +
      '- **Phạm Văn Đồng (1906 – 2000):** Phó Thủ tướng Chính phủ, tham gia chỉ đạo công tác hậu cần và dân vận tại căn cứ địa.\n' +
      '- **Văn Cao (1923 – 1995):** Nhạc sĩ sáng tác "Trường ca Sông Lô" ngay sau chiến thắng, ghi lại khí thế anh hùng trên dòng sông Lô.\n' +
      '- **Émile Bollaert (1890 – 1978):** Cao ủy Pháp ở Đông Dương, người vạch ra kế hoạch tiến công Việt Bắc Thu – Đông 1947.\n' +
      '- **Trung tá Sauvagnac:** Chỉ huy cánh quân nhảy dù xuống Bắc Kạn ngày 7/10/1947.\n' +
      '- **Tướng Beaufre:** Chỉ huy cánh quân đường thủy ngược sông Lô bị tổn thất nặng tại Đoan Hùng và Khe Lau.',
  },
  {
    topicKey: 'khangChienPhap',
    title: 'Chiến dịch Biên giới Thu – Đông 1950',
    slug: 'chien-dich-bien-gioi-1950',
    period: '1945-1954',
    year: 1950,
    readingTime: 18,
    orderIndex: 5,
    summary:
      'Chiến dịch tiến công quy mô lớn đầu tiên do ta chủ động mở, khai thông biên giới Việt – Trung dài 750 km, giành quyền chủ động trên chiến trường chính Bắc Bộ, đánh dấu bước trưởng thành của Quân đội nhân dân Việt Nam.',
    linkVideos: youtubeSearches(
      'Chiến dịch Biên giới Thu Đông 1950 phim tài liệu',
      'Chiến thắng Biên giới 1950 Cao Bằng tư liệu',
      'Battle of Route Coloniale 4 1950 documentary',
    ),
    linkImages: commonsFilePaths(
      'Batalla de Cao Bang.jpg',
      'RC4 vietnam.jpg',
      'Ho Chi Minh in Dong Khe, 1950.jpg',
      'Bataille de la RC4.svg',
    ),
    context:
      'Bước sang năm 1950, tình hình thế giới có nhiều chuyển biến lớn, có lợi cho cách mạng Việt Nam:\n' +
      '- Cách mạng Trung Quốc thắng lợi (1/10/1949), nước Cộng hòa Nhân dân Trung Hoa ra đời, mở ra cầu nối liền căn cứ địa Việt Bắc với hệ thống XHCN.\n' +
      '- Đầu năm 1950, Trung Quốc (18/1), Liên Xô (30/1) và các nước XHCN khác lần lượt công nhận và đặt quan hệ ngoại giao với Việt Nam Dân chủ Cộng hòa, phá vỡ thế bao vây cô lập của đế quốc.\n\n' +
      'Về phía Pháp – Mỹ:\n' +
      '- Tháng 5/1949, Pháp đề ra kế hoạch Rơ-ve (Revers), tăng cường hệ thống phòng ngự trên Đường số 4 (Cao Bằng – Lạng Sơn – Đình Lập), lập "hành lang Đông – Tây" nhằm cô lập Việt Bắc.\n' +
      '- Tháng 5/1949, Mỹ bắt đầu can thiệp sâu vào chiến tranh Đông Dương, viện trợ quân sự, kinh tế cho Pháp.\n\n' +
      'Tháng 6/1950, Ban Thường vụ Trung ương Đảng quyết định mở Chiến dịch Biên giới nhằm 3 mục tiêu: tiêu diệt một bộ phận quan trọng sinh lực địch; khai thông biên giới Việt – Trung; củng cố và mở rộng căn cứ địa Việt Bắc. Đây là chiến dịch tiến công có quy mô lớn đầu tiên do ta chủ động mở.',
    developments:
      '**Lựa chọn điểm đột phá:** Ban đầu, ta dự kiến đánh Cao Bằng – cứ điểm mạnh nhất trên Đường số 4. Tuy nhiên, sau cân nhắc, Bộ Chỉ huy quyết định chuyển sang đánh **Đông Khê** – cứ điểm có vị trí then chốt nhưng quân số ít hơn (300 quân địch), nằm giữa Cao Bằng và Thất Khê. Đánh Đông Khê sẽ cắt đôi phòng tuyến địch, cô lập Cao Bằng, tạo điều kiện "đánh điểm, diệt viện".\n\n' +
      '**Trận tiến công Đông Khê (16 – 18/9/1950):** Sáng sớm 16/9/1950, ta nổ súng tiến công cứ điểm Đông Khê – mở màn chiến dịch. Sau 2 ngày đêm chiến đấu cực kỳ ác liệt, đến 10 giờ ngày 18/9/1950, ta tiêu diệt hoàn toàn cứ điểm, diệt và bắt sống toàn bộ quân địch. Trong trận này, đồng chí La Văn Cầu đã nhờ đồng đội chặt cánh tay bị thương để tiếp tục ôm bộc phá tiến công lô cốt – biểu tượng cao đẹp của chủ nghĩa anh hùng cách mạng.\n\n' +
      '**Đánh quân tiếp viện (1 – 8/10/1950):** Mất Đông Khê, Cao Bằng bị cô lập. Pháp lúng túng và mắc đúng vào "kế nghi binh" của ta:\n' +
      '- Cho binh đoàn Lơ Pa-giơ (Le Page, 3.500 quân) từ Thất Khê tiến lên chiếm lại Đông Khê và đón binh đoàn Sác-tông.\n' +
      '- Cho binh đoàn Sác-tông (Charton, 2.000 quân) rút khỏi Cao Bằng theo Đường số 4 xuống bắt liên lạc với Lơ Pa-giơ.\n' +
      '- Cho quân nhảy dù xuống Thất Khê và tiến công Thái Nguyên để kéo chủ lực ta phải đối phó.\n\n' +
      'Đoán đúng ý đồ địch, ta bố trí mai phục trên các tuyến đường rút lui. Từ ngày 1 đến 8/10/1950, ta liên tiếp tiêu diệt cả hai binh đoàn Lơ Pa-giơ và Sác-tông tại khu vực Cốc Xá, điểm cao 477, Đông Khê, **bắt sống cả hai chỉ huy binh đoàn**.\n\n' +
      '**Truy kích, giải phóng dải biên giới (10 – 22/10/1950):** Hoảng sợ trước thất bại nặng nề, địch lần lượt rút khỏi Thất Khê, Na Sầm, Đồng Đăng, Lạng Sơn, Lộc Bình, Đình Lập. Cuộc rút lui trên Đường số 4 trở thành cuộc tháo chạy thảm hại. Ngày 22/10/1950, chiến dịch kết thúc thắng lợi hoàn toàn.',
    result:
      '- Loại khỏi vòng chiến đấu hơn 8.000 quân địch (chiếm 41% lực lượng cơ động của Pháp ở Bắc Bộ), bắt sống 2 chỉ huy binh đoàn Lơ Pa-giơ và Sác-tông.\n' +
      '- Thu trên 3.000 tấn vũ khí, trang bị các loại – đủ trang bị cho cả một đại đoàn chủ lực.\n' +
      '- Giải phóng tuyến biên giới Việt – Trung dài 750 km, từ Cao Bằng đến Đình Lập, với 35 vạn dân được giải phóng.\n' +
      '- Phá vỡ hoàn toàn hệ thống "hành lang Đông – Tây" và kế hoạch Rơ-ve của Pháp.\n' +
      '- Mở rộng và củng cố căn cứ địa Việt Bắc, nối liền căn cứ địa với các nước XHCN.\n' +
      '- Khai thông đường vận chuyển vũ khí, hàng viện trợ từ Trung Quốc và Liên Xô vào Việt Nam.',
    significance:
      '**Về chiến lược:**\n' +
      '- Là chiến dịch tiến công quy mô lớn đầu tiên do ta chủ động mở và giành thắng lợi, đánh dấu bước trưởng thành vượt bậc của Quân đội nhân dân Việt Nam.\n' +
      '- Quân ta giành quyền chủ động chiến lược trên chiến trường chính (Bắc Bộ); Pháp lâm vào thế bị động, từ tiến công chuyển sang phòng ngự bị động.\n' +
      '- Là bước chuẩn bị quan trọng cho cuộc tiến công chiến lược Đông – Xuân 1953 – 1954 và Chiến dịch Điện Biên Phủ.\n\n' +
      '**Về ngoại giao và quốc tế:**\n' +
      '- Khai thông đường tiếp xúc giữa Việt Nam với các nước XHCN, đặc biệt là Trung Quốc và Liên Xô.\n' +
      '- Mở ra điều kiện thuận lợi để ta nhận viện trợ vũ khí, trang bị, đào tạo cán bộ.\n' +
      '- Nâng cao uy tín và vị thế của Việt Nam Dân chủ Cộng hòa trên trường quốc tế.\n\n' +
      '**Về tinh thần:**\n' +
      '- Cổ vũ mạnh mẽ tinh thần kháng chiến của nhân dân cả nước.\n' +
      '- Tạo tiền đề tâm lý cho chiến thắng Điện Biên Phủ 4 năm sau.',
    figures:
      '- **Hồ Chí Minh (1890 – 1969):** Chủ tịch nước trực tiếp ra mặt trận chỉ đạo chiến dịch – chiến dịch duy nhất trong kháng chiến chống Pháp Bác có mặt tại trận địa. Người đã đến tận Đông Khê quan sát trận đánh, thăm hỏi bộ đội, viết thư động viên.\n' +
      '- **Võ Nguyên Giáp (1911 – 2013):** Tổng Tư lệnh kiêm Chỉ huy trưởng chiến dịch.\n' +
      '- **Trường Chinh (1907 – 1988):** Tổng Bí thư Đảng, người chủ trì Hội nghị quyết định mở chiến dịch.\n' +
      '- **Hoàng Văn Thái (1915 – 1986):** Tham mưu trưởng chiến dịch.\n' +
      '- **La Văn Cầu (1932 – nay):** Chiến sĩ Đại đoàn 308, trong trận Đông Khê đã nhờ đồng đội chặt cánh tay bị thương để tiếp tục ôm bộc phá đánh lô cốt địch; được phong Anh hùng Lực lượng vũ trang nhân dân năm 1952.\n' +
      '- **Trần Cừ (1920 – 1950):** Tiểu đoàn trưởng anh hùng hy sinh trong trận Đông Khê.\n' +
      '- **Đại tá Marcel Le Page:** Chỉ huy binh đoàn ứng cứu từ Thất Khê, bị ta tiêu diệt và bắt sống.\n' +
      '- **Trung tá Pierre Charton:** Chỉ huy binh đoàn rút khỏi Cao Bằng, cũng bị tiêu diệt và bắt sống cùng với Lơ Pa-giơ.\n' +
      '- **Henri Carpentier:** Tổng Chỉ huy quân đội Pháp ở Đông Dương 1949 – 1950, người chịu trách nhiệm về thất bại Biên giới.',
  },
  {
    topicKey: 'khangChienPhap',
    title: 'Chiến dịch Điện Biên Phủ 1954',
    slug: 'dien-bien-phu-1954',
    period: '1945-1954',
    year: 1954,
    readingTime: 22,
    orderIndex: 6,
    summary:
      'Chiến dịch "56 ngày đêm khoét núi, ngủ hầm, mưa dầm, cơm vắt" – chiến thắng quân sự lớn nhất của ta trong kháng chiến chống Pháp, đập tan tập đoàn cứ điểm mạnh nhất Đông Dương, buộc Pháp ký Hiệp định Genève; là chiến thắng "lừng lẫy năm châu, chấn động địa cầu".',
    linkVideos: youtubeSearches(
      'Chiến dịch Điện Biên Phủ 1954 phim tài liệu',
      'Điện Biên Phủ 56 ngày đêm phim tư liệu',
      'Battle of Dien Bien Phu 1954 documentary',
    ),
    linkImages: commonsFilePaths(
      'Battle of Dienbienphu, 1954, Final French Defeat (9732265971).jpg',
      'Artillery in Dien Bien Phu.jpg',
      'Contemporary Photo of Vietnminh Storming across Muong Thanh Bridge (1954) - Dien Bien Phu Victory Museum - Dien Bien Phu - Vietnam (48159225792).jpg',
      'DBP 13 mars 1954.png',
    ),
    context:
      'Sau 8 năm chiến tranh, đến năm 1953, Pháp đã bị tiêu hao nặng nề. Tháng 5/1953, Chính phủ Pháp cử tướng Na-va (Henri Navarre) sang làm Tổng chỉ huy quân đội Pháp ở Đông Dương với **"Kế hoạch Na-va"** được kỳ vọng sẽ kết thúc chiến tranh trong "danh dự" trong 18 tháng. Kế hoạch gồm 2 bước: (1) Thu – Đông 1953 đến Xuân 1954 phòng ngự ở Bắc Bộ, tiến công bình định Trung Bộ và Nam Đông Dương, xây dựng lực lượng cơ động chiến lược; (2) Thu – Đông 1954 chuyển lực lượng ra Bắc, tổ chức tiến công lớn quyết định.\n\n' +
      'Bộ Chính trị họp tháng 9/1953 quyết định mở cuộc tiến công chiến lược Đông – Xuân 1953 – 1954 với phương châm "Tích cực, chủ động, cơ động, linh hoạt; đánh ăn chắc, đánh chắc thắng". Ta mở 5 đòn tiến công, buộc địch phân tán lực lượng ra 5 nơi: Lai Châu, Trung Lào, Hạ Lào – Đông Bắc Campuchia, Tây Nguyên, Thượng Lào. Khi ta tiến công lên Tây Bắc, Na-va buộc phải nhảy dù xuống **Điện Biên Phủ** (20/11/1953), biến nơi đây thành điểm quyết chiến chiến lược – điều ngoài dự kiến của Na-va.\n\n' +
      'Pháp – Mỹ biến Điện Biên Phủ thành tập đoàn cứ điểm mạnh nhất Đông Dương: 49 cứ điểm, tổ chức thành 8 cụm cứ điểm, chia làm 3 phân khu (Bắc, Trung tâm, Nam); 16.200 quân tinh nhuệ; 2 sân bay; được đánh giá là "pháo đài bất khả xâm phạm". Tháng 12/1953, Bộ Chính trị quyết định mở Chiến dịch Điện Biên Phủ – trận quyết chiến chiến lược của cuộc kháng chiến chống Pháp.',
    developments:
      '**Chuyển phương châm tác chiến:** Ban đầu, ta dự định "đánh nhanh, thắng nhanh" trong 2 ngày 3 đêm. Tuy nhiên, sau khi quan sát thực địa, ngày 26/1/1954, Đại tướng Võ Nguyên Giáp ra quyết định khó khăn nhất trong đời cầm quân: **chuyển sang "đánh chắc, tiến chắc"**, kéo pháo ra để bố trí lại trận địa. Hàng vạn bộ đội và dân công đã kéo những khẩu pháo nặng 2,4 tấn qua đèo dốc hiểm trở. Tô Vĩnh Diện đã lấy thân mình chèn pháo, hy sinh để cứu khẩu pháo.\n\n' +
      'Chiến dịch diễn ra trong **56 ngày đêm** (13/3 – 7/5/1954) qua 3 đợt:\n\n' +
      '**Đợt 1 (13 – 17/3/1954) – Tiêu diệt phân khu Bắc:**\n' +
      '- 17h ngày 13/3/1954: Pháo binh ta khai hỏa, mở màn bằng tiến công cứ điểm Him Lam – "cánh cửa thép" của tập đoàn cứ điểm. Sau hơn 5 giờ, ta tiêu diệt hoàn toàn. Trận đánh gắn với anh hùng Phan Đình Giót lấy thân mình lấp lỗ châu mai.\n' +
      '- Ngày 14 – 15/3: Tiêu diệt cứ điểm Đồi Độc Lập.\n' +
      '- Ngày 17/3: Cứ điểm Bản Kéo địch ra hàng. Toàn bộ phân khu Bắc bị tiêu diệt.\n\n' +
      '**Đợt 2 (30/3 – 26/4/1954) – Tiến công phân khu Trung tâm:**\n' +
      '- Ta đồng loạt tiến công các cao điểm phía Đông che chở cho sở chỉ huy địch: E1 (Đồi Cháy), D1, C1, **A1** – nơi diễn ra cuộc chiến đấu giằng co ác liệt nhất kéo dài hơn 30 ngày đêm.\n' +
      '- Ta siết chặt vòng vây bằng hệ thống chiến hào dài hơn 100 km, cắt sân bay Mường Thanh và Hồng Cúm – đường tiếp tế duy nhất của địch.\n\n' +
      '**Đợt 3 (1 – 7/5/1954) – Tổng công kích:**\n' +
      '- Ngày 1/5: Tiến công các cứ điểm còn lại ở phân khu Trung tâm và Nam.\n' +
      '- Đêm 6 rạng 7/5: Ta cho nổ khối bộc phá 960 kg trong đường hầm dưới đồi A1, đánh chiếm A1.\n' +
      '- **17h30 ngày 7/5/1954: Lá cờ "Quyết chiến – Quyết thắng" tung bay trên nóc hầm De Castries.** Tướng De Castries cùng toàn bộ Bộ tham mưu ra hàng.\n' +
      '- Tại Hồng Cúm, đêm 7/5 địch tìm cách phá vây nhưng không thoát, sáng 8/5 ra hàng. Chiến dịch toàn thắng.',
    result:
      '- Tiêu diệt và bắt sống toàn bộ tập đoàn cứ điểm: **16.200 quân địch**, trong đó có 1 thiếu tướng, 16 đại tá và trung tá, hàng nghìn sĩ quan.\n' +
      '- Bắn rơi và phá hủy 62 máy bay các loại.\n' +
      '- Thu toàn bộ vũ khí, kho tàng, quân trang quân dụng của tập đoàn cứ điểm.\n' +
      '- Giải phóng hoàn toàn Tây Bắc Việt Nam.\n' +
      '- Đập tan hoàn toàn kế hoạch Na-va và mọi cố gắng chiến tranh của Pháp – Mỹ.\n' +
      '- Tạo điều kiện quyết định cho thắng lợi tại bàn đàm phán Genève: chỉ 1 ngày sau Điện Biên Phủ, Hội nghị Genève khai mạc phiên về Đông Dương (8/5/1954); ngày 21/7/1954 Hiệp định Genève được ký.',
    significance:
      '**Đối với dân tộc Việt Nam:**\n' +
      '- Là chiến thắng quân sự lớn nhất, "đỉnh cao chói lọi" của cuộc kháng chiến chống Pháp.\n' +
      '- Buộc Pháp phải chấp nhận ký Hiệp định Genève, chấm dứt chiến tranh, rút quân khỏi Đông Dương.\n' +
      '- Giải phóng hoàn toàn miền Bắc, đưa cách mạng Việt Nam chuyển sang giai đoạn mới.\n' +
      '- Chứng minh sức mạnh của chiến tranh nhân dân và tài thao lược của Đảng và Quân đội ta.\n\n' +
      '**Đối với thế giới:**\n' +
      '- "Lừng lẫy năm châu, chấn động địa cầu" – là chiến thắng đầu tiên trong lịch sử của một dân tộc nhỏ, thuộc địa, đánh bại hoàn toàn một đạo quân nhà nghề của một đế quốc lớn có vũ khí hiện đại.\n' +
      '- Mở đầu sự sụp đổ của chủ nghĩa thực dân kiểu cũ trên phạm vi toàn thế giới.\n' +
      '- Cổ vũ mạnh mẽ phong trào giải phóng dân tộc ở châu Á, châu Phi và Mỹ La-tinh; là tấm gương sáng cho An-giê-ri, Cu-ba và nhiều nước khác.\n' +
      '- Trở thành sự kiện được nghiên cứu trong các học viện quân sự hàng đầu thế giới.',
    figures:
      '- **Hồ Chí Minh (1890 – 1969):** Chủ tịch nước, người ra quyết định mở chiến dịch và động viên: "Chiến dịch này là một chiến dịch rất quan trọng… ta phải đánh thắng".\n' +
      '- **Võ Nguyên Giáp (1911 – 2013):** Bí thư Đảng ủy kiêm Tư lệnh chiến dịch, người ra quyết định lịch sử chuyển từ "đánh nhanh thắng nhanh" sang "đánh chắc tiến chắc" ngày 26/1/1954.\n' +
      '- **Hoàng Văn Thái (1915 – 1986):** Phó Tổng Tham mưu trưởng, Tham mưu trưởng chiến dịch.\n' +
      '- **Lê Liêm (1916 – 1985):** Chủ nhiệm Chính trị chiến dịch.\n' +
      '- **Đặng Kim Giang (1910 – 1983):** Chủ nhiệm Hậu cần chiến dịch, người tổ chức công tác hậu cần khổng lồ với 26 vạn dân công.\n' +
      '- **Phan Đình Giót (1922 – 1954):** Chiến sĩ Đại đoàn 312, lấy thân mình lấp lỗ châu mai trong trận Him Lam ngày 13/3/1954, hy sinh anh dũng.\n' +
      '- **Tô Vĩnh Diện (1924 – 1954):** Chiến sĩ pháo binh, lấy thân mình chèn pháo trong khi kéo pháo qua đèo, hy sinh để cứu khẩu pháo.\n' +
      '- **Bế Văn Đàn (1931 – 1953):** Chiến sĩ Đại đoàn 316, lấy thân làm giá súng trong trận Mường Pồn, hy sinh trước thềm chiến dịch.\n' +
      '- **Trần Can (1931 – 1954):** Tiểu đội trưởng Đại đoàn 312, anh hùng trong trận Him Lam và A1.\n' +
      '- **Henri Navarre (1898 – 1983):** Tổng Chỉ huy quân đội Pháp ở Đông Dương, tác giả kế hoạch Na-va.\n' +
      '- **Christian de Castries (1902 – 1991):** Chuẩn tướng, chỉ huy tập đoàn cứ điểm Điện Biên Phủ, bị bắt sống chiều 7/5/1954.',
  },
  {
    topicKey: 'khangChienPhap',
    title: 'Hiệp định Genève 1954',
    slug: 'hiep-dinh-geneve-1954',
    period: '1945-1954',
    year: 1954,
    readingTime: 16,
    orderIndex: 7,
    summary:
      'Hiệp định ký ngày 21/7/1954 chấm dứt chiến tranh, lập lại hòa bình ở Đông Dương; là văn bản pháp lý quốc tế đầu tiên các cường quốc công nhận các quyền dân tộc cơ bản của nhân dân ba nước Việt Nam, Lào, Campuchia; lấy vĩ tuyến 17 làm giới tuyến quân sự tạm thời chia Việt Nam thành hai miền.',
    linkVideos: youtubeSearches(
      'Hiệp định Genève 1954 Việt Nam phim tài liệu',
      'Geneva Conference 1954 Vietnam documentary',
      'Hội nghị Genève 1954 Đông Dương tư liệu',
    ),
    linkImages: commonsFilePaths(
      '1954 Geneva Conference.jpg',
      'Division of Vietnam Geneve Accord.png',
      'Phái đoàn Việt Nam tại Hội nghị Genève (1954).jpg',
      'Accord de Genève 1954 Viêt Nam.jpg',
    ),
    context:
      'Sau Chiến tranh thế giới thứ hai, xu thế hòa hoãn từng bước hình thành. Đầu năm 1954, Hội nghị Ngoại trưởng 4 nước Liên Xô, Mỹ, Anh, Pháp họp tại Béc-lin (1/1954) thỏa thuận triệu tập một hội nghị quốc tế tại Genève (Thụy Sĩ) để giải quyết vấn đề Triều Tiên và lập lại hòa bình ở Đông Dương.\n\n' +
      'Trước đó, tháng 11/1953, Chủ tịch Hồ Chí Minh trả lời phỏng vấn báo Expressen (Thụy Điển), tuyên bố Việt Nam sẵn sàng đàm phán hòa bình trên cơ sở Pháp công nhận độc lập, thống nhất và toàn vẹn lãnh thổ của Việt Nam. Tuyên bố này đã mở đường cho khả năng giải quyết bằng thương lượng.\n\n' +
      'Hội nghị Genève khai mạc ngày 26/4/1954 (về vấn đề Triều Tiên), riêng phiên họp về Đông Dương khai mạc ngày 8/5/1954 – đúng một ngày sau chiến thắng Điện Biên Phủ. Thất bại quân sự thảm hại tại Điện Biên Phủ đã làm rung chuyển nước Pháp: Chính phủ Laniel đổ, Chính phủ mới của Pierre Mendès-France lên thay cam kết phải đạt được hiệp định ngừng bắn trong 30 ngày, nếu không sẽ từ chức.',
    developments:
      '**Thành phần tham dự (9 đoàn):**\n' +
      '- 5 cường quốc: Liên Xô, Trung Quốc, Anh, Pháp, Mỹ.\n' +
      '- 4 nước Đông Dương: Việt Nam Dân chủ Cộng hòa (do Phó Thủ tướng Phạm Văn Đồng dẫn đầu), Quốc gia Việt Nam (chính quyền Bảo Đại), Vương quốc Lào và Vương quốc Campuchia.\n' +
      '- Lực lượng kháng chiến Lào (Pathet Lào) và Khmer Issarak không được mời chính thức.\n' +
      'Hai đồng Chủ tịch hội nghị: Liên Xô và Anh.\n\n' +
      '**Diễn biến đàm phán (75 ngày, 8/5 – 21/7/1954):** Cuộc đàm phán diễn ra cực kỳ phức tạp với 8 phiên toàn thể và 23 phiên hẹp:\n' +
      '- *Lập trường ban đầu của ta:* Đòi Pháp công nhận độc lập, chủ quyền, thống nhất và toàn vẹn lãnh thổ của ba nước Đông Dương; rút quân; tổ chức tổng tuyển cử tự do.\n' +
      '- *Lập trường Pháp:* Muốn duy trì sự có mặt và ảnh hưởng tại Đông Dương.\n' +
      '- *Lập trường Mỹ:* Phá hoại hội nghị, không muốn có giải pháp hòa bình; cuối cùng không ký, chỉ ra "Tuyên bố đơn phương" không thừa nhận một số điều khoản.\n' +
      '- *Vai trò các nước lớn:* Liên Xô và Trung Quốc, vì lợi ích chiến lược của riêng mình, đã có những thỏa hiệp nhất định, tác động đến lập trường của đoàn Việt Nam.\n\n' +
      '**Ký kết Hiệp định (21/7/1954):** Đến giờ chót, các bên đi đến các thỏa thuận cuối cùng. Hiệp định gồm: Hiệp định đình chiến ở Việt Nam, Lào, Campuchia và Tuyên bố cuối cùng của Hội nghị.\n\n' +
      '**Nội dung cơ bản:**\n' +
      '- Các nước cam kết tôn trọng độc lập, chủ quyền, thống nhất và toàn vẹn lãnh thổ của ba nước Việt Nam, Lào, Campuchia.\n' +
      '- Hai bên thực hiện ngừng bắn, lập lại hòa bình trên toàn Đông Dương.\n' +
      '- Ở Việt Nam: lấy **vĩ tuyến 17** (sông Bến Hải, Quảng Trị) làm giới tuyến quân sự tạm thời. Quân đội nhân dân Việt Nam tập kết về miền Bắc, quân đội Liên hiệp Pháp tập kết về miền Nam. Đây chỉ là **giới tuyến tạm thời, không phải biên giới quốc gia hay biên giới chính trị**.\n' +
      '- Ở Lào: lực lượng kháng chiến tập kết về 2 tỉnh Sầm Nưa và Phongsali.\n' +
      '- Việt Nam tiến hành Tổng tuyển cử tự do trong cả nước **vào tháng 7/1956** dưới sự giám sát của Ủy ban quốc tế (Ấn Độ, Ba Lan, Canada) để thống nhất đất nước.\n' +
      '- Cấm đưa quân đội, vũ khí mới vào Việt Nam; cấm Việt Nam tham gia liên minh quân sự nào.',
    result:
      '- Hiệp định Genève chính thức được ký kết ngày 21/7/1954, chấm dứt cuộc chiến tranh xâm lược của thực dân Pháp kéo dài 9 năm.\n' +
      '- Pháp phải rút hết quân khỏi Đông Dương, kết thúc gần một thế kỷ thống trị của chủ nghĩa thực dân Pháp.\n' +
      '- Miền Bắc Việt Nam (từ vĩ tuyến 17 trở ra) hoàn toàn được giải phóng.\n' +
      '- Trong gần 300 ngày sau Hiệp định, hơn 14 vạn cán bộ, bộ đội miền Nam tập kết ra Bắc; gần 100 vạn dân miền Bắc di cư vào Nam (chủ yếu là người Công giáo).\n' +
      '- Tuy nhiên: đất nước **tạm thời bị chia cắt** thành hai miền với hai chế độ chính trị – xã hội khác nhau; nhiều cán bộ ở các vùng giải phóng phải chuyển giao cho đối phương, bị địch khủng bố sau này; tổng tuyển cử 1956 đã không diễn ra do Mỹ – Ngô Đình Diệm phá hoại.',
    significance:
      '**Thắng lợi to lớn:**\n' +
      '- Là **văn bản pháp lý quốc tế đầu tiên** ghi nhận các quyền dân tộc cơ bản của nhân dân ba nước Đông Dương và buộc các nước tham dự cam kết tôn trọng.\n' +
      '- Đánh dấu thắng lợi vĩ đại của cuộc kháng chiến chống Pháp, mở ra giai đoạn mới của cách mạng Việt Nam.\n' +
      '- Miền Bắc có điều kiện đi lên xây dựng CNXH, làm hậu phương vững chắc cho đấu tranh giải phóng miền Nam.\n' +
      '- Cổ vũ phong trào giải phóng dân tộc trên thế giới, đặc biệt ở châu Á – Phi.\n\n' +
      '**Hạn chế và bài học:**\n' +
      '- Đất nước Việt Nam tạm thời bị chia cắt; do Mỹ phá hoại Hiệp định, dân tộc Việt Nam buộc phải tiếp tục 21 năm kháng chiến chống Mỹ.\n' +
      '- Bài học sâu sắc: trong đàm phán quốc tế, dù dựa vào các nước lớn vẫn phải giữ vững **độc lập tự chủ**; tránh để quyền lợi của nước lớn áp đặt lên quyền lợi dân tộc – bài học được vận dụng triệt để tại Hội nghị Paris sau này.\n' +
      '- Khẳng định nguyên tắc: sức mạnh trên bàn đàm phán phụ thuộc vào sức mạnh trên chiến trường (Điện Biên Phủ là tiền đề cho Genève).',
    figures:
      '- **Hồ Chí Minh (1890 – 1969):** Chủ tịch nước, người chỉ đạo chiến lược tổng thể cuộc đấu tranh ngoại giao tại Genève.\n' +
      '- **Phạm Văn Đồng (1906 – 2000):** Phó Thủ tướng kiêm Bộ trưởng Ngoại giao, **Trưởng đoàn Việt Nam Dân chủ Cộng hòa** tại Hội nghị Genève, người trực tiếp đấu tranh ngoại giao.\n' +
      '- **Tạ Quang Bửu (1910 – 1986):** Thứ trưởng Bộ Quốc phòng, người ký Hiệp định đình chiến ở Việt Nam thay mặt Bộ Tổng Tư lệnh Quân đội nhân dân Việt Nam.\n' +
      '- **Hà Văn Lâu (1918 – 2016):** Trưởng phái đoàn quân sự Việt Nam tại Hội nghị Genève.\n' +
      '- **Vyacheslav Molotov (1890 – 1986):** Ngoại trưởng Liên Xô, đồng Chủ tịch Hội nghị, đóng vai trò quan trọng trong đàm phán.\n' +
      '- **Chu Ân Lai (1898 – 1976):** Thủ tướng kiêm Bộ trưởng Ngoại giao Trung Quốc, có ảnh hưởng lớn đến cục diện đàm phán; có những thỏa hiệp gây tranh cãi từ phía Việt Nam.\n' +
      '- **Anthony Eden (1897 – 1977):** Ngoại trưởng Anh, đồng Chủ tịch Hội nghị.\n' +
      '- **Pierre Mendès-France (1907 – 1982):** Thủ tướng Pháp từ 18/6/1954, người cam kết "30 ngày phải có hiệp định ngừng bắn".\n' +
      '- **Walter Bedell Smith:** Thứ trưởng Ngoại giao Mỹ, Trưởng đoàn Mỹ, ra "Tuyên bố đơn phương" không ký Hiệp định.\n' +
      '- **Trần Văn Đỗ:** Trưởng đoàn Quốc gia Việt Nam (Bảo Đại), từ chối ký Hiệp định.',
  },
  {
    topicKey: 'khangChienMy',
    title: 'Phong trào Đồng khởi 1959–1960',
    slug: 'dong-khoi-1959-1960',
    period: '1954-1975',
    year: 1960,
    readingTime: 18,
    orderIndex: 1,
    summary:
      'Phong trào nổi dậy quy mô lớn của nhân dân miền Nam, mở đầu là Đồng khởi Bến Tre (17/1/1960), làm lung lay tận gốc chính quyền Mỹ – Diệm, chuyển cách mạng miền Nam từ thế giữ gìn lực lượng sang thế tiến công, làm phá sản chiến lược "chiến tranh đơn phương".',
    linkVideos: youtubeSearches(
      'Phong trào Đồng khởi Bến Tre 1960 phim tài liệu',
      'Đồng khởi 1960 Bến Tre tư liệu',
      'Mặt trận Dân tộc Giải phóng miền Nam Việt Nam 1960',
    ),
    linkImages: commonsFilePaths(
      'Flag of the National Liberation Front of Southern Vietnam.svg',
      'Emblem of Viet Cong.svg',
      'NLF Main Force troops.jpg',
      'Nguyen Chi Thanh and Chu Huy Man.jpg',
    ),
    context:
      'Sau Hiệp định Genève, Mỹ nhanh chóng nhảy vào thay thế Pháp ở miền Nam, hậu thuẫn Ngô Đình Diệm lập "Việt Nam Cộng hòa" (10/1955), với âm mưu biến miền Nam thành thuộc địa kiểu mới và chia cắt lâu dài đất nước.\n\n' +
      'Chính quyền Ngô Đình Diệm thực hiện hàng loạt chính sách phản động:\n' +
      '- Từ chối hiệp thương Tổng tuyển cử thống nhất đất nước vào tháng 7/1956 theo Hiệp định Genève.\n' +
      '- Thi hành chính sách "tố cộng, diệt cộng" cực kỳ tàn bạo, mở các chiến dịch khủng bố đẫm máu (Trương Tấn Bửu, Thoại Ngọc Hầu…).\n' +
      '- Tháng 5/1959, ban hành **Luật 10/59** đặt cộng sản ngoài vòng pháp luật, lê máy chém khắp miền Nam, tuyên án tử hình ngay tại chỗ không cần xét xử.\n\n' +
      'Từ 1954 đến 1959, lực lượng cách mạng miền Nam tổn thất nặng nề: 9/10 cán bộ, đảng viên ở Nam Bộ bị tổn thất; từ 60.000 đảng viên năm 1954 chỉ còn khoảng 5.000 đảng viên năm 1959; hàng nghìn cơ sở cách mạng tan vỡ.\n\n' +
      'Tình thế đặt ra yêu cầu cấp bách: phải có chuyển hướng chỉ đạo chiến lược – không thể tiếp tục đấu tranh thuần túy hòa bình, phải chuyển sang đấu tranh có vũ trang.',
    developments:
      '**Nghị quyết 15 (1/1959) – Bước ngoặt chiến lược:** Hội nghị lần thứ 15 Ban Chấp hành Trung ương Đảng (khóa II) ra Nghị quyết lịch sử:\n' +
      '- Đánh giá Mỹ – Diệm là kẻ thù chính, nguy hiểm nhất.\n' +
      '- Xác định con đường cách mạng miền Nam: sử dụng **bạo lực cách mạng** để giải phóng miền Nam, **kết hợp đấu tranh chính trị với đấu tranh vũ trang**.\n' +
      '- Phương châm: lấy đấu tranh chính trị làm chủ yếu, kết hợp với đấu tranh vũ trang.\n\n' +
      '**Các cuộc khởi nghĩa cục bộ:** Cuối 1959 – đầu 1960, phong trào nổi dậy lẻ tẻ đã nổ ra:\n' +
      '- Khởi nghĩa Bác Ái (Ninh Thuận, 2/1959).\n' +
      '- Khởi nghĩa Trà Bồng (Quảng Ngãi, 8/1959).\n' +
      '- Phong trào nổi dậy ở miền Tây Nam Bộ, Tây Ninh, Mỹ Tho…\n\n' +
      '**Đồng khởi Bến Tre – Ngọn cờ đầu (17/1/1960):** Bến Tre được chọn vì có điều kiện địa lý thuận lợi (cù lao, sông nước), truyền thống cách mạng và sự lãnh đạo sáng tạo của Tỉnh ủy.\n\n' +
      'Ngày 17/1/1960, dưới sự lãnh đạo của Tỉnh ủy Bến Tre và đồng chí **Nguyễn Thị Định** (Phó Bí thư Tỉnh ủy), nhân dân 3 xã điểm **Định Thủy, Phước Hiệp, Bình Khánh** (huyện Mỏ Cày) đồng loạt nổi dậy, dùng "vũ khí" thô sơ (giáo, mác, gậy gộc) và chiến thuật **"3 mũi giáp công"** (chính trị – binh vận – vũ trang) để diệt ác phá kìm, thành lập Ủy ban Nhân dân tự quản.\n\n' +
      'Đặc biệt, **"Đội quân tóc dài"** – các bà, các chị Bến Tre – trở thành lực lượng đấu tranh chính trị độc đáo, khiến địch khiếp sợ.\n\n' +
      'Phong trào nhanh chóng lan ra toàn tỉnh Bến Tre, sau đó lan ra khắp Nam Bộ và Tây Nguyên, Trung Bộ.\n\n' +
      '**Mặt trận Dân tộc Giải phóng miền Nam Việt Nam ra đời (20/12/1960):** Tại xã Tân Lập, huyện Châu Thành (Tây Ninh), Mặt trận chính thức được thành lập, do luật sư **Nguyễn Hữu Thọ** làm Chủ tịch. Tháng 2/1961, các lực lượng vũ trang nhân dân giải phóng miền Nam được thống nhất thành **Quân giải phóng miền Nam Việt Nam**.',
    result:
      '- Đến cuối năm 1960, ta làm chủ hoàn toàn hoặc một phần **600/1.298 xã ở Nam Bộ** với hơn 3 triệu dân.\n' +
      '- Ở Trung Bộ và Tây Nguyên: làm chủ **904/3.829 thôn**, giải phóng nhiều vùng đất đai rộng lớn.\n' +
      '- Hệ thống chính quyền địch ở nông thôn bị tan rã trên phạm vi rộng.\n' +
      '- Hàng vạn binh lính, sĩ quan ngụy bỏ trốn hoặc đầu hàng.\n' +
      '- Nhiều khu căn cứ cách mạng được mở rộng và củng cố (rừng U Minh, Đồng Tháp Mười, miền Đông Nam Bộ, Tây Nguyên…).\n' +
      '- Mặt trận Dân tộc Giải phóng miền Nam Việt Nam (20/12/1960) ra đời, là tổ chức tập hợp, đoàn kết và lãnh đạo các lực lượng yêu nước miền Nam.\n' +
      '- Quân giải phóng miền Nam Việt Nam (2/1961) ra đời, hợp nhất các lực lượng vũ trang nhân dân giải phóng.',
    significance:
      '**Đối với cách mạng miền Nam:**\n' +
      '- Giáng đòn nặng nề vào chính quyền tay sai Ngô Đình Diệm, làm lung lay tận gốc bộ máy thống trị của địch ở nông thôn.\n' +
      '- Chuyển cách mạng miền Nam từ thế giữ gìn lực lượng sang thế tiến công, từ đấu tranh chính trị đơn thuần sang kết hợp đấu tranh chính trị với đấu tranh vũ trang.\n' +
      '- Đặt nền móng cho việc hình thành các căn cứ cách mạng và lực lượng vũ trang nhân dân giải phóng.\n\n' +
      '**Đối với chiến lược của Mỹ:**\n' +
      '- **Làm phá sản chiến lược "chiến tranh đơn phương"** (1954 – 1960) của Mỹ – kiểu chiến tranh dùng quân đội tay sai dưới sự chỉ huy của cố vấn Mỹ.\n' +
      '- Buộc Mỹ chuyển sang chiến lược "Chiến tranh đặc biệt" (1961 – 1965), đánh dấu sự can thiệp sâu hơn của Mỹ vào cuộc chiến.\n\n' +
      '**Đối với phong trào cách mạng thế giới:**\n' +
      '- Cổ vũ phong trào giải phóng dân tộc trên thế giới, đặc biệt ở châu Á – Phi – Mỹ La-tinh.\n' +
      '- Để lại nhiều bài học quý về phương pháp đấu tranh "ba mũi giáp công" – một sáng tạo độc đáo của cách mạng Việt Nam.',
    figures:
      '- **Lê Duẩn (1907 – 1986):** Bí thư Xứ ủy Nam Bộ, tác giả "Đề cương cách mạng miền Nam" (1956) – cơ sở quan trọng cho Nghị quyết 15. Tổng Bí thư từ 9/1960, người chỉ đạo chiến lược cách mạng miền Nam.\n' +
      '- **Nguyễn Thị Định (1920 – 1992):** Phó Bí thư Tỉnh ủy Bến Tre, người trực tiếp lãnh đạo Đồng khởi Bến Tre 17/1/1960; sau là Phó Tổng Tư lệnh Quân giải phóng miền Nam Việt Nam, nữ tướng đầu tiên của Quân đội nhân dân Việt Nam (1974).\n' +
      '- **Nguyễn Hữu Thọ (1910 – 1996):** Luật sư, Chủ tịch đầu tiên của Mặt trận Dân tộc Giải phóng miền Nam Việt Nam (20/12/1960), sau là Chủ tịch Hội đồng cố vấn Chính phủ Cách mạng lâm thời.\n' +
      '- **Huỳnh Tấn Phát (1913 – 1989):** Phó Chủ tịch Mặt trận Dân tộc Giải phóng miền Nam Việt Nam, sau là Chủ tịch Chính phủ Cách mạng lâm thời Cộng hòa Miền Nam Việt Nam.\n' +
      '- **Võ Chí Công (1912 – 2011):** Bí thư Khu ủy Khu V, người chỉ đạo khởi nghĩa Trà Bồng (8/1959).\n' +
      '- **Trần Văn Trà (1919 – 1996):** Tướng lĩnh quan trọng của Quân giải phóng miền Nam Việt Nam.\n' +
      '- **Ngô Đình Diệm (1901 – 1963):** Tổng thống "Việt Nam Cộng hòa", người ban hành Luật 10/59, đối tượng đấu tranh chính của Đồng khởi.\n' +
      '- **Ngô Đình Nhu (1910 – 1963):** Cố vấn chính trị cho Diệm, người trực tiếp thiết kế chính sách "ấp chiến lược" và đàn áp cộng sản.',
  },
  {
    topicKey: 'khangChienMy',
    title: 'Cuộc Tổng tiến công và nổi dậy Tết Mậu Thân 1968',
    slug: 'tet-mau-than-1968',
    period: '1954-1975',
    year: 1968,
    readingTime: 20,
    orderIndex: 2,
    summary:
      'Cuộc Tổng tiến công và nổi dậy đồng loạt vào hầu hết các đô thị miền Nam đêm Giao thừa Tết Mậu Thân 1968, giáng đòn bất ngờ làm lung lay ý chí xâm lược của Mỹ, buộc Mỹ phải xuống thang chiến tranh, chấp nhận ngồi vào bàn đàm phán Paris và làm phá sản hoàn toàn chiến lược "Chiến tranh cục bộ".',
    linkVideos: youtubeSearches(
      'Tết Mậu Thân 1968 phim tài liệu',
      'Tổng tiến công và nổi dậy Tết Mậu Thân 1968 tư liệu',
      'Tet Offensive 1968 documentary',
    ),
    linkImages: commonsFilePaths(
      'Tet1968.jpg',
      'ARVN Rangers defend Saigon, Tet Offensive.jpg',
      'A deserted street in Saigon during the Tet fighting.jpg',
      'Cholon after Tet Offensive operations 1968.jpg',
    ),
    context:
      'Sau khi chiến lược "Chiến tranh đặc biệt" (1961 – 1965) bị phá sản, từ giữa 1965, Mỹ triển khai chiến lược **"Chiến tranh cục bộ"** ở miền Nam và **chiến tranh phá hoại miền Bắc** lần thứ nhất bằng không quân và hải quân. Đặc điểm:\n' +
      '- Sử dụng quân Mỹ làm lực lượng chiến đấu chủ yếu, kết hợp quân đội đồng minh (Hàn Quốc, Australia, New Zealand, Philippines, Thái Lan…) và quân ngụy Sài Gòn.\n' +
      '- Đến cuối 1967, quân Mỹ và đồng minh ở miền Nam lên tới gần 1,5 triệu (trong đó hơn 50 vạn quân Mỹ).\n' +
      '- Mở các cuộc hành quân "tìm diệt" quy mô lớn (Át-tơn-bo-rô, Gian-xơn Xi-ti, Cê-da Phôn-xơ), sử dụng vũ khí hiện đại, B-52, chất độc da cam.\n\n' +
      'Quân và dân miền Nam giành nhiều thắng lợi: chiến thắng Núi Thành (5/1965), Vạn Tường (8/1965), Plây Me, Ba Gia, Bình Giã, Đồng Xoài, đánh bại các cuộc hành quân chiến lược của Mỹ trong hai mùa khô 1965 – 1966 và 1966 – 1967.\n\n' +
      'Đến cuối 1967, chiến tranh ở Việt Nam trở thành gánh nặng khổng lồ với Mỹ: chi phí quá lớn, thương vong tăng cao, phong trào phản chiến trong lòng nước Mỹ và trên thế giới dâng cao. Tuy nhiên, giới cầm quyền Mỹ vẫn lạc quan tuyên bố "ánh sáng cuối đường hầm" đã hiện ra.',
    developments:
      '**Chủ trương:** Tháng 12/1967, Bộ Chính trị (Hội nghị Trung ương 14 khóa III tháng 1/1968 thông qua) quyết định mở cuộc **Tổng tiến công và nổi dậy đồng loạt trên toàn miền Nam** trong dịp Tết Nguyên đán Mậu Thân 1968 nhằm "giáng cho địch một đòn quyết định, làm thay đổi cục diện chiến tranh".\n\n' +
      'Phương châm: tiến công đồng loạt, bất ngờ, kết hợp tiến công quân sự với nổi dậy của quần chúng. Thời điểm: đêm Giao thừa Tết Nguyên đán – địch chủ quan, lơ là cảnh giác nhất. Hướng chủ yếu: các đô thị lớn, nhất là Sài Gòn – Gia Định, Huế, Đà Nẵng.\n\n' +
      'Cuộc Tổng tiến công và nổi dậy diễn ra qua 3 đợt:\n\n' +
      '**Đợt 1 (30/1 – 25/2/1968):** Đêm 30 rạng 31/1/1968 (đêm Giao thừa Tết Mậu Thân), quân và dân ta đồng loạt nổ súng tiến công vào **4/6 thành phố lớn, 37/44 thị xã** và hàng trăm thị trấn, quận lỵ trên khắp miền Nam.\n' +
      '- *Tại Sài Gòn:* Các "đội biệt động thành" tiến công vào các mục tiêu đầu não: **Tòa Đại sứ Mỹ** (Đội 11 chiếm giữ tầng trệt 6 giờ, gây chấn động dư luận Mỹ và thế giới), Dinh Độc Lập, Bộ Tổng Tham mưu ngụy, Đài Phát thanh Sài Gòn, Bộ Tư lệnh Hải quân ngụy và sân bay Tân Sơn Nhất.\n' +
      '- *Tại Huế:* Cuộc tiến công mạnh mẽ nhất. Quân và dân ta làm chủ hoàn toàn thành phố Huế suốt **25 ngày đêm** (31/1 – 25/2/1968), lập chính quyền cách mạng, treo cờ Mặt trận trên Kỳ đài Huế.\n' +
      '- *Các thành phố khác:* Đà Nẵng, Nha Trang, Cần Thơ, Quy Nhơn, Mỹ Tho, Đà Lạt đều bị tiến công đồng loạt.\n\n' +
      '**Đợt 2 (tháng 5 – 6/1968):** Ta tiếp tục tiến công vào các đô thị, đặc biệt là Sài Gòn, để duy trì áp lực với Mỹ. Tuy nhiên, do địch đã có sự chuẩn bị, lực lượng ta không còn yếu tố bất ngờ, nên tổn thất khá lớn.\n\n' +
      '**Đợt 3 (tháng 8 – 9/1968):** Ta tiến hành đợt tiến công cuối cùng để duy trì sức ép trên bàn đàm phán. Đến cuối 1968, cuộc Tổng tiến công và nổi dậy kết thúc.',
    result:
      '- *Về quân sự:* Loại khỏi vòng chiến đấu khoảng 147.000 quân địch (trong đó có 43.000 quân Mỹ), phá hủy nhiều phương tiện chiến tranh.\n' +
      '- *Về chính trị – chiến lược (thắng lợi lớn nhất):*\n' +
      '  + Giáng đòn cực mạnh, bất ngờ vào ý chí xâm lược của Mỹ ngay tại nước Mỹ. Hình ảnh đặc công ta đánh vào Tòa Đại sứ Mỹ được truyền hình trực tiếp khắp thế giới, gây sốc dư luận.\n' +
      '  + Ngày **31/3/1968**, Tổng thống Mỹ Lyndon B. Johnson tuyên bố: ngừng ném bom miền Bắc từ vĩ tuyến 20 trở ra; chấp nhận ngồi vào bàn đàm phán Paris với Việt Nam; bản thân ông không ra tranh cử Tổng thống nhiệm kỳ mới.\n' +
      '  + Ngày **13/5/1968**, Hội nghị Paris bắt đầu họp giữa Việt Nam Dân chủ Cộng hòa và Hoa Kỳ.\n' +
      '  + Mỹ buộc chuyển từ chiến lược "Chiến tranh cục bộ" sang "Việt Nam hóa chiến tranh".\n' +
      '- *Tổn thất:* Lực lượng vũ trang và cơ sở cách mạng ở các đô thị bị tổn thất nặng nề do chủ quan ở đợt 2 và đợt 3; sau Mậu Thân, địch tiến hành "bình định cấp tốc" gây nhiều khó khăn.',
    significance:
      '**Là bước ngoặt chiến lược trong cuộc kháng chiến chống Mỹ:**\n' +
      '- Mở ra cục diện **"vừa đánh vừa đàm"** – kết hợp đấu tranh quân sự, chính trị với đấu tranh ngoại giao – một sáng tạo của Đảng ta.\n' +
      '- Buộc Mỹ phải xuống thang chiến tranh, chuyển từ "leo thang" sang "xuống thang"; bắt đầu rút dần quân Mỹ khỏi Việt Nam.\n' +
      '- Làm phá sản hoàn toàn chiến lược "Chiến tranh cục bộ" của Mỹ.\n\n' +
      '**Tác động đến thế giới:**\n' +
      '- Cổ vũ mạnh mẽ phong trào phản chiến trong lòng nước Mỹ và trên toàn thế giới.\n' +
      '- Khẳng định sức mạnh của chiến tranh nhân dân Việt Nam.\n' +
      '- Làm thay đổi nhận thức của thế giới về cuộc chiến tranh Việt Nam: Mỹ không thể thắng dù có ưu thế tuyệt đối về vũ khí.\n\n' +
      '**Bài học kinh nghiệm:**\n' +
      '- Nghệ thuật chọn thời điểm, hướng tiến công bất ngờ – đánh vào đầu não và đô thị địch để gây hiệu ứng chiến lược.\n' +
      '- Bài học về đánh giá đúng so sánh lực lượng, không chủ quan duy ý chí khi đề ra các đợt tiến công tiếp theo.',
    figures:
      '- **Hồ Chí Minh (1890 – 1969):** Chủ tịch nước, người ra Lời chúc Tết Mậu Thân 1968 cũng là hiệu lệnh tổng tiến công: "Tiến lên! Toàn thắng ắt về ta!".\n' +
      '- **Lê Duẩn (1907 – 1986):** Bí thư thứ nhất Ban Chấp hành Trung ương Đảng, người chủ trì quyết định mở Tổng tiến công và nổi dậy.\n' +
      '- **Võ Nguyên Giáp (1911 – 2013):** Bộ trưởng Bộ Quốc phòng, tham gia chỉ đạo chiến lược.\n' +
      '- **Văn Tiến Dũng (1917 – 2002):** Tổng Tham mưu trưởng, người trực tiếp chỉ đạo kế hoạch tác chiến.\n' +
      '- **Trần Văn Trà (1919 – 1996):** Tư lệnh Quân giải phóng miền Nam, Tư lệnh chiến trường B2, người chỉ huy mặt trận Sài Gòn – Gia Định.\n' +
      '- **Trần Độ (1923 – 2002):** Phó Tư lệnh, Phó Chính ủy chiến trường B2 trong Tết Mậu Thân.\n' +
      '- **Bảy Lốp (Nguyễn Văn Lém):** Chiến sĩ biệt động thành Sài Gòn, bị tướng Nguyễn Ngọc Loan bắn chết trên đường phố ngày 1/2/1968 – bức ảnh do Eddie Adams chụp gây chấn động lương tâm thế giới, làm bùng phát phong trào phản chiến tại Mỹ.\n' +
      '- **Lyndon B. Johnson (1908 – 1973):** Tổng thống Mỹ, người đưa ra tuyên bố 31/3/1968 chấp nhận đàm phán và không ra tranh cử.\n' +
      '- **William Westmoreland (1914 – 2005):** Tướng Mỹ, Tổng Chỉ huy quân Mỹ tại Việt Nam, bị triệu hồi sau Tết Mậu Thân.\n' +
      '- **Robert McNamara (1916 – 2009):** Bộ trưởng Quốc phòng Mỹ, từ chức tháng 2/1968 sau cú sốc Mậu Thân.',
  },
  {
    topicKey: 'khangChienMy',
    title: 'Hiệp định Paris 1973',
    slug: 'hiep-dinh-paris-1973',
    period: '1954-1975',
    year: 1973,
    readingTime: 20,
    orderIndex: 3,
    summary:
      'Hiệp định ký ngày 27/1/1973 sau gần 5 năm đàm phán cam go, buộc Mỹ phải rút hết quân và công nhận các quyền dân tộc cơ bản của nhân dân Việt Nam; là thắng lợi của nghệ thuật "vừa đánh vừa đàm", tạo điều kiện quyết định để ta giải phóng hoàn toàn miền Nam, thống nhất đất nước.',
    linkVideos: youtubeSearches(
      'Hiệp định Paris 1973 Việt Nam phim tài liệu',
      'Paris Peace Accords 1973 Vietnam documentary',
      'Lê Đức Thọ Henry Kissinger Hiệp định Paris 1973',
    ),
    linkImages: commonsFilePaths(
      'Vietnam peace agreement signing.jpg',
      'Paris Peace Accords Approximate Cease Fire Lines.png',
      'Female VC await transport to release point, Can Tho, January 1973.jpg',
      'PAVN prisoner release, Thach Han River, 24 February 1973.jpg',
    ),
    context:
      'Sau thất bại nặng nề của cuộc Tổng tiến công và nổi dậy Tết Mậu Thân 1968, ngày 31/3/1968, Tổng thống Mỹ Johnson tuyên bố ngừng ném bom miền Bắc từ vĩ tuyến 20 trở ra và chấp nhận đàm phán với Việt Nam Dân chủ Cộng hòa.\n\n' +
      '**Các giai đoạn của hội nghị Paris:**\n' +
      '- *Hai bên (5/1968 – 1/1969):* Hội nghị Paris bắt đầu họp ngày 13/5/1968 giữa Việt Nam Dân chủ Cộng hòa (đại diện Bộ trưởng Xuân Thủy, sau là cố vấn đặc biệt Lê Đức Thọ) và Hoa Kỳ.\n' +
      '- *Bốn bên (từ 25/1/1969):* Hội nghị mở rộng thành 4 bên, có thêm Mặt trận Dân tộc Giải phóng miền Nam Việt Nam (sau là Chính phủ Cách mạng lâm thời Cộng hòa Miền Nam Việt Nam, do bà Nguyễn Thị Bình làm Trưởng đoàn) và chính quyền Việt Nam Cộng hòa (Sài Gòn).\n\n' +
      'Hội nghị Paris kéo dài gần 5 năm (5/1968 – 1/1973) với **202 phiên họp công khai, 24 phiên gặp riêng** giữa Lê Đức Thọ – Henry Kissinger, là cuộc đàm phán dài nhất trong lịch sử ngoại giao thế giới thế kỷ XX.\n\n' +
      'Đảng ta xác định: **"sức mạnh ngoại giao gắn liền với sức mạnh quân sự và chính trị trên chiến trường"**. Mỗi bước tiến trên bàn đàm phán đều gắn với một thắng lợi quân sự, đặc biệt là Tổng tiến công chiến lược 1972 (Quảng Trị, Tây Nguyên, Đông Nam Bộ) và "Điện Biên Phủ trên không" cuối 1972.',
    developments:
      '**Cuộc đàm phán cam go:**\n' +
      '- *Lập trường Việt Nam:* Hoa Kỳ phải chấm dứt chiến tranh, rút hết quân; tôn trọng các quyền dân tộc cơ bản của nhân dân Việt Nam và quyền tự quyết của nhân dân miền Nam; vấn đề chính quyền ở miền Nam do nhân dân miền Nam tự giải quyết.\n' +
      '- *Lập trường Mỹ:* Đòi rút quân hai bên (kể cả quân giải phóng cũng phải rút khỏi miền Nam); duy trì chính quyền tay sai Nguyễn Văn Thiệu.\n\n' +
      '**"Điện Biên Phủ trên không" (18 – 29/12/1972) – đòn quyết định:** Tháng 10/1972, hai bên đã thỏa thuận được dự thảo Hiệp định. Tuy nhiên, sau khi Nixon tái đắc cử (11/1972), Mỹ lật lọng, đưa ra hơn 100 điểm sửa đổi. Để gây sức ép, Mỹ tiến hành chiến dịch tập kích đường không chiến lược bằng B-52 vào Hà Nội, Hải Phòng – chiến dịch "Linebacker II", nhằm "đưa miền Bắc Việt Nam trở về thời kỳ đồ đá".\n\n' +
      'Quân và dân miền Bắc đã anh dũng đánh bại cuộc tập kích, làm nên trận **"Hà Nội – Điện Biên Phủ trên không"** 12 ngày đêm lịch sử: bắn rơi **81 máy bay**, trong đó có **34 chiếc B-52** (chiếm 17% số B-52 của Mỹ), 5 chiếc F-111; bắt sống nhiều phi công B-52. Đây là thất bại nặng nề chưa từng có của không quân chiến lược Mỹ, buộc Mỹ tuyên bố ngừng ném bom và trở lại bàn đàm phán theo lập trường của ta.\n\n' +
      '**Ký kết Hiệp định (27/1/1973):** Tại Trung tâm Hội nghị Quốc tế (Đại lộ Kléber, Paris), Hiệp định được ký kết giữa 4 bên: Việt Nam Dân chủ Cộng hòa (Nguyễn Duy Trinh), Chính phủ Cách mạng lâm thời Cộng hòa Miền Nam Việt Nam (Nguyễn Thị Bình), Hoa Kỳ (William P. Rogers), Việt Nam Cộng hòa (Trần Văn Lắm).\n\n' +
      '**Nội dung cơ bản (9 chương, 23 điều, 4 nghị định thư):**\n' +
      '- Hoa Kỳ và các nước cam kết **tôn trọng độc lập, chủ quyền, thống nhất và toàn vẹn lãnh thổ của Việt Nam**.\n' +
      '- Hoa Kỳ và đồng minh **rút hết quân đội, cố vấn quân sự, vũ khí ra khỏi miền Nam trong vòng 60 ngày**.\n' +
      '- Hai bên miền Nam ngừng bắn tại chỗ, giữ nguyên vùng kiểm soát.\n' +
      '- Công nhận ở miền Nam có hai chính quyền, hai quân đội, hai vùng kiểm soát và ba lực lượng chính trị.\n' +
      '- Việc thống nhất nước Việt Nam thực hiện từng bước bằng phương pháp hòa bình.\n' +
      '- Hai bên trao trả tù binh và dân thường bị bắt trong 60 ngày.\n' +
      '- Hoa Kỳ cam kết góp phần vào việc hàn gắn vết thương chiến tranh.',
    result:
      '- Hiệp định Paris chính thức được ký kết ngày 27/1/1973, đánh dấu thắng lợi to lớn của cuộc kháng chiến chống Mỹ.\n' +
      '- Hoa Kỳ phải chính thức công nhận các quyền dân tộc cơ bản của nhân dân Việt Nam.\n' +
      '- Trong vòng 60 ngày sau Hiệp định, hơn 2 vạn lính Mỹ cuối cùng và toàn bộ quân đồng minh rút khỏi Việt Nam.\n' +
      '- Hai bên trao trả tù binh: hàng nghìn phi công Mỹ bị bắt trong chiến tranh phá hoại được trao trả; ta cũng nhận lại nhiều cán bộ, chiến sĩ bị địch giam giữ.\n' +
      '- So sánh lực lượng ở miền Nam thay đổi căn bản có lợi cho cách mạng: ta giữ vững vùng giải phóng, có thêm vũ khí và lực lượng từ miền Bắc; địch mất chỗ dựa quan trọng nhất là quân Mỹ.\n' +
      '- Tạo điều kiện chiến lược quyết định để ta chuẩn bị Tổng tiến công và nổi dậy Xuân 1975.',
    significance:
      '**Đối với cách mạng Việt Nam:**\n' +
      '- Là thắng lợi lịch sử quan trọng, kết quả của hơn 18 năm chiến đấu kiên cường, bền bỉ.\n' +
      '- Buộc Mỹ phải công nhận các quyền dân tộc cơ bản của nhân dân Việt Nam, từ bỏ chính sách xâm lược, rút quân về nước.\n' +
      '- Làm phá sản hoàn toàn chiến lược "Việt Nam hóa chiến tranh" và "Học thuyết Nixon" ở Đông Dương.\n' +
      '- Tạo bước ngoặt mới và điều kiện thuận lợi quyết định để nhân dân ta tiến tới giải phóng hoàn toàn miền Nam, thống nhất đất nước.\n\n' +
      '**Đối với thế giới:**\n' +
      '- Đánh dấu sự thất bại nặng nề về chiến lược của Mỹ – cường quốc số một thế giới – trong cuộc chiến tranh kéo dài và tốn kém nhất sau Thế chiến II.\n' +
      '- Cổ vũ phong trào giải phóng dân tộc trên toàn thế giới.\n' +
      '- Là thắng lợi của lương tri loài người và phong trào phản chiến quốc tế.\n\n' +
      '**Bài học kinh nghiệm:**\n' +
      '- Sự kết hợp tài tình giữa đấu tranh quân sự, chính trị và ngoại giao – nghệ thuật "vừa đánh vừa đàm" sáng tạo.\n' +
      '- Giữ vững nguyên tắc, linh hoạt về sách lược; kiên trì mục tiêu chiến lược qua quá trình đàm phán dài và phức tạp.\n' +
      '- So với Genève 1954, ta giữ vững được độc lập tự chủ tốt hơn, không để các nước lớn áp đặt.',
    figures:
      '- **Lê Đức Thọ (1911 – 1990):** Ủy viên Bộ Chính trị, cố vấn đặc biệt của Đoàn Việt Nam tại Hội nghị Paris, người trực tiếp đàm phán bí mật với Henry Kissinger. Được trao giải Nobel Hòa bình 1973 cùng Kissinger nhưng đã từ chối với lý do "hòa bình thực sự chưa đến với Việt Nam".\n' +
      '- **Xuân Thủy (1912 – 1985):** Bộ trưởng Ngoại giao, Trưởng đoàn Việt Nam Dân chủ Cộng hòa tại Hội nghị Paris trong suốt gần 5 năm.\n' +
      '- **Nguyễn Duy Trinh (1910 – 1985):** Phó Thủ tướng kiêm Bộ trưởng Ngoại giao, người ký Hiệp định Paris thay mặt Việt Nam Dân chủ Cộng hòa ngày 27/1/1973.\n' +
      '- **Nguyễn Thị Bình (1927 – nay):** Bộ trưởng Ngoại giao Chính phủ Cách mạng lâm thời Cộng hòa Miền Nam Việt Nam, Trưởng đoàn đàm phán và là người ký Hiệp định Paris. Sau là Phó Chủ tịch nước Cộng hòa Xã hội Chủ nghĩa Việt Nam.\n' +
      '- **Phạm Văn Đồng (1906 – 2000):** Thủ tướng Chính phủ, chỉ đạo chiến lược đàm phán.\n' +
      '- **Lê Duẩn (1907 – 1986):** Bí thư thứ nhất Ban Chấp hành Trung ương Đảng, người ra các quyết định chiến lược về đường lối đàm phán.\n' +
      '- **Phạm Tuân (1947 – nay):** Phi công Việt Nam đầu tiên bắn rơi B-52 trên bầu trời Hà Nội đêm 27/12/1972 – đòn quyết định buộc Mỹ trở lại bàn đàm phán.\n' +
      '- **Henry Kissinger (1923 – 2023):** Cố vấn An ninh quốc gia Mỹ, sau là Ngoại trưởng, người trực tiếp đàm phán bí mật với Lê Đức Thọ. Nhận giải Nobel Hòa bình 1973.\n' +
      '- **Richard Nixon (1913 – 1994):** Tổng thống Mỹ, người chủ trương "Việt Nam hóa chiến tranh" và ra lệnh ném bom B-52 vào Hà Nội cuối 1972.\n' +
      '- **William P. Rogers:** Ngoại trưởng Mỹ, người ký Hiệp định Paris thay mặt Hoa Kỳ.\n' +
      '- **Nguyễn Văn Thiệu (1923 – 2001):** Tổng thống Việt Nam Cộng hòa, kẻ phản đối mạnh mẽ Hiệp định, cuối cùng buộc phải chấp nhận.',
  },
  {
    topicKey: 'khangChienMy',
    title: 'Chiến dịch Tây Nguyên 1975',
    slug: 'chien-dich-tay-nguyen-1975',
    period: '1954-1975',
    year: 1975,
    readingTime: 18,
    orderIndex: 4,
    summary:
      'Chiến dịch mở màn cuộc Tổng tiến công và nổi dậy Xuân 1975, với "đòn điểm trúng huyệt" Buôn Ma Thuột tạo bước ngoặt chiến lược, chuyển cuộc kháng chiến từ tiến công chiến lược sang tổng tiến công chiến lược, mở ra thời cơ giải phóng hoàn toàn miền Nam.',
    linkVideos: youtubeSearches(
      'Chiến dịch Tây Nguyên 1975 phim tài liệu',
      'Buôn Ma Thuột 1975 phim tư liệu',
      'Central Highlands Campaign 1975 Vietnam documentary',
    ),
    linkImages: commonsFilePaths(
      'HCMCampaign.svg',
      'Buôn Ma Thuột city square.jpg',
      'Chợ trung ương Ban Mê Thuột năm 1969.jpg',
      'Anti-communists001.jpg',
    ),
    context:
      'Sau Hiệp định Paris (27/1/1973), Mỹ rút hết quân đội nhưng vẫn tiếp tục viện trợ quân sự, kinh tế khổng lồ cho chính quyền Nguyễn Văn Thiệu. Chính quyền Sài Gòn ngang ngược phá hoại Hiệp định, mở các cuộc hành quân "tràn ngập lãnh thổ", lấn chiếm vùng giải phóng. Tuy nhiên, do thiếu sự can thiệp trực tiếp của Mỹ, chính quyền và quân đội Sài Gòn ngày càng suy yếu.\n\n' +
      'Từ giữa 1974, **so sánh lực lượng ở miền Nam đã thay đổi căn bản có lợi cho cách mạng:**\n' +
      '- Vùng giải phóng mở rộng, quân chủ lực ta được củng cố, trang bị hiện đại hơn.\n' +
      '- Tuyến đường Hồ Chí Minh được xây dựng hoàn chỉnh, đường ống dẫn dầu kéo dài vào tận Lộc Ninh.\n' +
      '- Quân đội Sài Gòn giảm sút sức chiến đấu nghiêm trọng do thiếu viện trợ Mỹ (sau khi Quốc hội Mỹ cắt giảm viện trợ 1974 – 1975).\n\n' +
      '**Thắng lợi Phước Long (6/1/1975):** Ta giải phóng hoàn toàn tỉnh Phước Long – tỉnh đầu tiên ở miền Nam được hoàn toàn giải phóng sau Hiệp định Paris. Thắng lợi này là "trận trinh sát chiến lược": chứng tỏ sức mạnh ta, sự yếu kém của quân Sài Gòn và việc Mỹ khó có khả năng can thiệp trở lại.\n\n' +
      'Bộ Chính trị họp (10/1974 và 1/1975) thông qua kế hoạch giải phóng miền Nam trong 2 năm 1975 – 1976, đồng thời dự kiến: **"Nếu thời cơ đến vào đầu hoặc cuối năm 1975 thì lập tức giải phóng miền Nam trong năm 1975"**.',
    developments:
      '**Tại sao chọn Tây Nguyên và Buôn Ma Thuột?** Tây Nguyên là địa bàn chiến lược nối Hạ Lào, Đông Bắc Campuchia với Trung Bộ và Nam Bộ; địa hình rừng núi rộng lớn, thuận lợi cho ta tập trung lực lượng; đặc biệt **địch bố phòng tương đối sơ hở** so với Quảng Trị, Đông Nam Bộ. Buôn Ma Thuột được chọn vì là "yết hầu" của Tây Nguyên: trung tâm chính trị – kinh tế của Đắk Lắk, đầu mối giao thông, nhưng địch bố phòng yếu so với Pleiku, Kon Tum.\n\n' +
      'Chiến dịch do **Đại tướng Văn Tiến Dũng** trực tiếp chỉ huy (đại diện Bộ Tổng Tư lệnh tại mặt trận), Trung tướng Hoàng Minh Thảo làm Tư lệnh chiến dịch.\n\n' +
      '**Nghi binh và mở màn (4 – 9/3/1975):** Ta thực hiện nghi binh xuất sắc, làm địch phán đoán sai hướng tiến công chính:\n' +
      '- Ngày 4/3: Cắt đường 19, đường 21 – chia cắt Tây Nguyên với đồng bằng.\n' +
      '- Ngày 8/3: Đánh chiếm Đức Lập, cắt đường 14.\n' +
      '- Đánh mạnh quanh Pleiku, Kon Tum để thu hút sự chú ý của địch lên Bắc Tây Nguyên. Tư lệnh Quân khu II ngụy Phạm Văn Phú tin chắc ta sẽ đánh Pleiku.\n\n' +
      '**Trận quyết chiến Buôn Ma Thuột (10 – 11/3/1975):** Sáng sớm 10/3/1975, ta nổ súng tiến công Buôn Ma Thuột – "đòn điểm trúng huyệt". Ta huy động 5 trung đoàn bộ binh, 2 trung đoàn xe tăng – thiết giáp, 4 trung đoàn pháo binh, tiến công đồng loạt. Sau hơn 32 giờ chiến đấu, đến chiều 11/3/1975, ta hoàn toàn làm chủ thị xã Buôn Ma Thuột, tiêu diệt và bắt sống toàn bộ Sư đoàn 23 ngụy.\n\n' +
      '**Đánh quân cứu viện (14 – 18/3/1975):** Nguyễn Văn Thiệu vội vã điều quân từ Pleiku và đồng bằng ven biển lên phản kích. Ta chủ động đánh bại các cánh quân ứng cứu tại Phước An, Nông Trại, tiêu diệt phần lớn Sư đoàn 23 còn lại và lực lượng phản kích.\n\n' +
      '**Địch tháo chạy hỗn loạn trên Đường số 7 (16 – 24/3/1975):** Ngày 14/3/1975, Nguyễn Văn Thiệu họp tại Cam Ranh, ra lệnh **rút bỏ toàn bộ Tây Nguyên** về giữ vùng duyên hải miền Trung. Cuộc rút lui theo Đường số 7 trong điều kiện cực kỳ hỗn loạn: quân ngụy chạy trước, dân theo sau, đường tắc nghẽn. Ta truy kích, đánh tan tành các đơn vị địch. Cuộc rút lui chiến lược trở thành cuộc tháo chạy thảm hại chưa từng có. Đến 24/3/1975, chiến dịch kết thúc thắng lợi hoàn toàn.',
    result:
      '- Tây Nguyên rộng lớn được giải phóng hoàn toàn với gần **60 vạn dân**.\n' +
      '- Tiêu diệt và làm tan rã hoàn toàn Quân đoàn II – Quân khu II của quân đội Sài Gòn.\n' +
      '- Loại khỏi vòng chiến đấu hàng vạn quân địch, thu nhiều phương tiện chiến tranh, vũ khí.\n' +
      '- Phá vỡ thế trận phòng ngự chiến lược của địch ở miền Trung – Tây Nguyên.\n' +
      '- Cô lập và làm sụp đổ tinh thần lực lượng địch ở Huế – Đà Nẵng, tạo điều kiện thắng lợi Chiến dịch Huế – Đà Nẵng (21 – 29/3/1975).\n' +
      '- Ngày 25/3/1975, Bộ Chính trị quyết định: **"Phải tập trung nhanh nhất lực lượng, binh khí kỹ thuật và vật chất, giải phóng miền Nam trước mùa mưa"** (tức tháng 4/1975).',
    significance:
      '**Đối với cục diện chiến trường:**\n' +
      '- Là chiến dịch quyết chiến chiến lược mở màn cuộc Tổng tiến công và nổi dậy Xuân 1975.\n' +
      '- Tạo bước ngoặt chiến lược: chuyển cuộc kháng chiến chống Mỹ từ tiến công chiến lược cục bộ sang **tổng tiến công chiến lược** trên toàn miền Nam.\n' +
      '- Phá vỡ thế trận phòng ngự của địch, mở ra thời cơ chiến lược lớn để giải phóng hoàn toàn miền Nam ngay trong năm 1975.\n\n' +
      '**Về nghệ thuật quân sự:**\n' +
      '- Mẫu mực về việc chọn đúng địa bàn và điểm tiến công chiến lược: Tây Nguyên – địa bàn quan trọng nhưng địch yếu; Buôn Ma Thuột – yết hầu của Tây Nguyên.\n' +
      '- Nghệ thuật nghi binh xuất sắc, lừa được tướng địch điều quân lên Pleiku.\n' +
      '- Tập trung lực lượng áp đảo tại điểm quyết định, tạo ưu thế tuyệt đối.\n' +
      '- Phối hợp chặt giữa tiến công và truy kích, biến cuộc rút lui có tổ chức của địch thành thảm họa.\n\n' +
      '**Về chỉ đạo chiến lược:**\n' +
      '- Bài học về nắm bắt thời cơ chiến lược kịp thời, quyết đoán: Bộ Chính trị chuyển từ kế hoạch 2 năm sang kế hoạch giải phóng miền Nam ngay trong năm 1975.\n' +
      '- Dự kiến "nếu thời cơ đến…" là một sáng tạo tư duy chiến lược cực kỳ thông minh.',
    figures:
      '- **Lê Duẩn (1907 – 1986):** Bí thư thứ nhất Ban Chấp hành Trung ương Đảng, người chủ trì các Hội nghị Bộ Chính trị quyết định kế hoạch giải phóng miền Nam.\n' +
      '- **Võ Nguyên Giáp (1911 – 2013):** Bộ trưởng Bộ Quốc phòng, Tổng Tư lệnh, người trực tiếp chỉ đạo chiến lược.\n' +
      '- **Văn Tiến Dũng (1917 – 2002):** Tổng Tham mưu trưởng, đại diện Bộ Tổng Tư lệnh tại mặt trận Tây Nguyên, trực tiếp chỉ huy chiến dịch.\n' +
      '- **Hoàng Minh Thảo (1921 – 2008):** Trung tướng, Tư lệnh chiến dịch Tây Nguyên.\n' +
      '- **Đặng Vũ Hiệp (1925 – 2008):** Chính ủy chiến dịch Tây Nguyên.\n' +
      '- **Vũ Lăng (1921 – 1988):** Phó Tư lệnh chiến dịch Tây Nguyên.\n' +
      '- **Y Blôk Êban:** Cán bộ địa phương người Ê-đê, có vai trò quan trọng trong công tác dân vận và xây dựng cơ sở tại Đắk Lắk.\n' +
      '- **Nguyễn Văn Thiệu (1923 – 2001):** Tổng thống Việt Nam Cộng hòa, người ra lệnh sai lầm rút bỏ Tây Nguyên ngày 14/3/1975 tại Cam Ranh.\n' +
      '- **Phạm Văn Phú (1929 – 1975):** Thiếu tướng, Tư lệnh Quân khu II – Quân đoàn II ngụy, người chịu trách nhiệm trực tiếp về thất bại Tây Nguyên; tự sát ngày 30/4/1975.\n' +
      '- **Vũ Văn Giai:** Đại tá, Tỉnh trưởng Đắk Lắk, bị bắt khi Buôn Ma Thuột thất thủ.',
  },
  {
    topicKey: 'khangChienMy',
    title: 'Chiến dịch Hồ Chí Minh 1975',
    slug: 'chien-dich-ho-chi-minh-1975',
    period: '1954-1975',
    year: 1975,
    readingTime: 22,
    orderIndex: 5,
    summary:
      'Trận quyết chiến chiến lược cuối cùng của cuộc kháng chiến chống Mỹ, giải phóng Sài Gòn ngày 30/4/1975, kết thúc thắng lợi 21 năm kháng chiến chống Mỹ, 30 năm chiến tranh giải phóng dân tộc; mở ra kỷ nguyên độc lập, thống nhất và đi lên chủ nghĩa xã hội của dân tộc Việt Nam.',
    linkVideos: youtubeSearches(
      'Chiến dịch Hồ Chí Minh 1975 phim tài liệu',
      'Giải phóng Sài Gòn 30/4/1975 phim tư liệu',
      'Fall of Saigon 30 April 1975 documentary',
    ),
    linkImages: commonsFilePaths(
      'T-54 tank in Vietnam Military History Museum.jpg',
      '2023-12-10 T-54 tank No. 843 at the Independence Palace, Saigon 01.jpg',
      'HCMCampaign.svg',
      'Vietnamese refugees disembarking helicopter, Operation Frequent Wind.jpg',
      'Fleet deployment for Operation Frequent Wind.jpg',
    ),
    context:
      'Sau thắng lợi Chiến dịch Tây Nguyên (24/3/1975), cách mạng miền Nam giành quyền chủ động hoàn toàn. Ta liên tiếp giành thắng lợi to lớn:\n' +
      '- **Chiến dịch Huế – Đà Nẵng (21 – 29/3/1975):** Ngày 26/3/1975 giải phóng Huế và toàn tỉnh Thừa Thiên; ngày 29/3/1975 giải phóng Đà Nẵng – căn cứ quân sự liên hợp lớn thứ 2 ở miền Nam.\n' +
      '- Từ cuối tháng 3 đến giữa tháng 4/1975: Giải phóng các tỉnh duyên hải miền Trung (Quảng Ngãi, Bình Định, Phú Yên, Khánh Hòa, Ninh Thuận, Bình Thuận), một số tỉnh Đông Nam Bộ.\n\n' +
      '**Quyết định lịch sử của Bộ Chính trị:**\n' +
      '- Ngày 25/3/1975, Bộ Chính trị xác định: "Thời cơ chiến lược đã đến, ta có điều kiện hoàn thành sớm quyết tâm giải phóng miền Nam".\n' +
      '- Ngày 31/3/1975, Bộ Chính trị họp mở rộng, ra Nghị quyết quyết tâm hoàn thành giải phóng miền Nam **trong tháng 4/1975**.\n' +
      '- Phương châm: **"Thần tốc, táo bạo, bất ngờ, chắc thắng"**.\n' +
      '- Khẩu hiệu hành động (điện 7/4/1975 của Đại tướng Võ Nguyên Giáp): **"Thần tốc, thần tốc hơn nữa; táo bạo, táo bạo hơn nữa; tranh thủ từng giờ, từng phút, xốc tới mặt trận, giải phóng miền Nam. Quyết chiến và toàn thắng!"**\n\n' +
      'Ngày 14/4/1975, Bộ Chính trị đồng ý đặt tên chiến dịch giải phóng Sài Gòn – Gia Định là **Chiến dịch Hồ Chí Minh** – để mỗi cán bộ, chiến sĩ vào trận với khí thế thiêng liêng nhất, thể hiện ý nguyện của Bác Hồ và toàn dân tộc.',
    developments:
      '**Tổ chức lực lượng:** Ta huy động lực lượng lớn nhất từ trước đến nay – **5 quân đoàn chủ lực** (Quân đoàn 1, 2, 3, 4 và Đoàn 232 tương đương quân đoàn), cùng nhiều đơn vị binh chủng và lực lượng vũ trang địa phương, tổng quân số khoảng **27 vạn quân**. Cuộc hành quân thần tốc của Quân đoàn 2 từ Đà Nẵng vào Nam (gần 1.000 km, qua 18 tỉnh) là kỳ tích hậu cần – chỉ huy.\n\n' +
      '**Phương án tác chiến:** Tiến công Sài Gòn theo **5 hướng**:\n' +
      '1. Hướng Tây Bắc (Quân đoàn 3): từ Tây Ninh.\n' +
      '2. Hướng Bắc và Đông Bắc (Quân đoàn 1): từ Bình Dương.\n' +
      '3. Hướng Đông (Quân đoàn 4): từ Xuân Lộc, Long Khánh.\n' +
      '4. Hướng Đông Nam (Quân đoàn 2): từ Bà Rịa – Vũng Tàu.\n' +
      '5. Hướng Tây và Tây Nam (Đoàn 232 và lực lượng địa phương Khu 8, Khu 9): cắt Đường số 4, chia cắt Sài Gòn với đồng bằng sông Cửu Long.\n\n' +
      'Mục tiêu chủ yếu: Dinh Độc Lập, Bộ Tổng Tham mưu, Bộ Tư lệnh Biệt khu Thủ đô, Bộ Tư lệnh Cảnh sát Đô thành, sân bay Tân Sơn Nhất.\n\n' +
      '**Mở "cánh cửa thép" Xuân Lộc (9 – 21/4/1975):** Sau 12 ngày chiến đấu ác liệt, ngày 21/4/1975 ta giải phóng hoàn toàn Xuân Lộc, mở toang cánh cửa tiến vào Sài Gòn từ hướng Đông. Cùng ngày, Nguyễn Văn Thiệu phải từ chức Tổng thống.\n\n' +
      '**Mở màn chiến dịch (17h ngày 26/4/1975):** Cả 5 cánh quân đồng loạt tiến công vào các tuyến phòng thủ vòng ngoài của địch.\n\n' +
      '**Đập tan các tuyến phòng ngự (26 – 28/4):** Quân đoàn 2 đánh chiếm Nước Trong, trường thiết giáp Long Thành; Quân đoàn 4 đánh chiếm Trảng Bom, Hố Nai, tiến về Biên Hòa; Quân đoàn 1 đánh chiếm Tân Uyên, Lái Thiêu; Quân đoàn 3 đánh chiếm Đồng Dù, Củ Chi, Hóc Môn; Đoàn 232 cắt Đường số 4.\n\n' +
      '**Phi đội "Quyết Thắng" (chiều 28/4/1975):** 5 chiếc A-37 chiến lợi phẩm (do phi công Nguyễn Thành Trung dẫn đầu) ném bom sân bay Tân Sơn Nhất, phá hủy nhiều máy bay địch, làm rối loạn cầu hàng không di tản của Mỹ.\n\n' +
      '**Tổng tiến công vào nội đô (đêm 28 rạng 29/4/1975):** Các cánh quân nhanh chóng tiêu diệt các cụm cứ điểm cuối cùng: Bộ Tư lệnh Hải quân ngụy, Bộ Tổng Tham mưu, sân bay Tân Sơn Nhất.\n\n' +
      '**Giờ phút lịch sử – Trưa 30/4/1975:**\n' +
      '- **10h45:** Xe tăng số hiệu **390** của Lữ đoàn 203, Quân đoàn 2 húc đổ cổng chính Dinh Độc Lập. Đại úy Bùi Quang Thận chạy lên nóc Dinh hạ cờ ba sọc, kéo lá cờ giải phóng.\n' +
      '- **11h30:** Lá cờ Chính phủ Cách mạng lâm thời Cộng hòa Miền Nam Việt Nam tung bay trên nóc Dinh Độc Lập. Tổng thống ngụy quyền **Dương Văn Minh** tuyên bố **đầu hàng vô điều kiện**.\n\n' +
      '**Giải phóng các vùng còn lại:** Ngày 1/5/1975, các tỉnh đồng bằng sông Cửu Long lần lượt được giải phóng. Ngày 2/5/1975, toàn bộ miền Nam đất liền được giải phóng hoàn toàn. Ta tiếp tục giải phóng các đảo, quần đảo do quân đội Sài Gòn chiếm giữ ở Trường Sa.',
    result:
      '- Tiêu diệt và làm tan rã hoàn toàn quân đội Sài Gòn (hơn 1 triệu quân) và bộ máy chính quyền ngụy từ trung ương đến địa phương.\n' +
      '- Bắt sống toàn bộ nội các chính quyền Dương Văn Minh tại Dinh Độc Lập trưa 30/4/1975.\n' +
      '- Thu nhiều vũ khí và phương tiện chiến tranh hiện đại của địch.\n' +
      '- Giải phóng hoàn toàn Sài Gòn – Gia Định và miền Nam Việt Nam.\n' +
      '- Cuộc kháng chiến chống Mỹ kéo dài 21 năm và 30 năm chiến tranh giải phóng dân tộc kết thúc thắng lợi hoàn toàn.\n' +
      '- Ngày 25/4/1976, Tổng tuyển cử bầu Quốc hội chung của cả nước được tổ chức.\n' +
      '- Ngày 2/7/1976, Quốc hội khóa VI quyết định đổi tên nước thành **Cộng hòa Xã hội Chủ nghĩa Việt Nam**, lấy Hà Nội làm thủ đô, đổi tên thành phố Sài Gòn – Gia Định thành **Thành phố Hồ Chí Minh**.',
    significance:
      '**Đối với dân tộc Việt Nam:**\n' +
      '- Kết thúc thắng lợi 21 năm kháng chiến chống Mỹ, cứu nước và 30 năm chiến tranh giải phóng dân tộc, bảo vệ Tổ quốc kể từ Cách mạng tháng Tám 1945.\n' +
      '- Chấm dứt vĩnh viễn ách thống trị của chủ nghĩa đế quốc trên đất nước ta, hoàn thành cuộc cách mạng dân tộc dân chủ nhân dân trong cả nước.\n' +
      '- Mở ra kỷ nguyên mới của lịch sử dân tộc – kỷ nguyên đất nước độc lập, thống nhất, đi lên chủ nghĩa xã hội.\n' +
      '- Là một trong những thắng lợi vĩ đại nhất trong lịch sử dựng nước và giữ nước của dân tộc Việt Nam.\n\n' +
      '**Đối với thế giới:**\n' +
      '- Là thất bại quân sự và chính trị lớn nhất trong lịch sử nước Mỹ.\n' +
      '- Cổ vũ mạnh mẽ phong trào cách mạng và phong trào giải phóng dân tộc thế giới.\n' +
      '- Góp phần làm thay đổi cục diện thế giới theo hướng có lợi cho phong trào hòa bình, độc lập dân tộc, dân chủ và CNXH.\n' +
      '- Việt Nam trở thành biểu tượng của lương tri và phẩm giá con người, tấm gương cho các dân tộc bị áp bức.\n\n' +
      '**Nguyên nhân thắng lợi:**\n' +
      '- Sự lãnh đạo sáng suốt của Đảng, đứng đầu là Chủ tịch Hồ Chí Minh, với đường lối cách mạng đúng đắn, sáng tạo, độc lập tự chủ.\n' +
      '- Nhân dân Việt Nam yêu nước nồng nàn, đoàn kết, anh hùng; quyết tâm hy sinh vì độc lập, tự do.\n' +
      '- Hậu phương miền Bắc XHCN không ngừng được củng cố, làm tròn nghĩa vụ thiêng liêng đối với tiền tuyến lớn.\n' +
      '- Quân đội nhân dân Việt Nam có nghệ thuật quân sự tài giỏi và tinh thần chiến đấu vô song.\n' +
      '- Sự đoàn kết chiến đấu Việt Nam – Lào – Campuchia và sự ủng hộ to lớn của các nước XHCN, bạn bè quốc tế, phong trào phản chiến.',
    figures:
      '- **Lê Duẩn (1907 – 1986):** Bí thư thứ nhất Ban Chấp hành Trung ương Đảng, người chỉ đạo cao nhất chiến lược giải phóng miền Nam.\n' +
      '- **Võ Nguyên Giáp (1911 – 2013):** Bộ trưởng Bộ Quốc phòng, Tổng Tư lệnh, người ra mệnh lệnh lịch sử "Thần tốc, thần tốc hơn nữa…" ngày 7/4/1975.\n' +
      '- **Văn Tiến Dũng (1917 – 2002):** Đại tướng, **Tư lệnh Chiến dịch Hồ Chí Minh**, đại diện Bộ Tổng Tư lệnh tại mặt trận miền Nam.\n' +
      '- **Phạm Hùng (1912 – 1988):** Ủy viên Bộ Chính trị, **Chính ủy Chiến dịch Hồ Chí Minh**, Bí thư Trung ương Cục miền Nam.\n' +
      '- **Trần Văn Trà (1919 – 1996):** Thượng tướng, Phó Tư lệnh chiến dịch, Tư lệnh Quân giải phóng miền Nam.\n' +
      '- **Lê Đức Anh (1920 – 2019):** Trung tướng, Phó Tư lệnh chiến dịch, sau là Chủ tịch nước.\n' +
      '- **Lê Trọng Tấn (1914 – 1986):** Trung tướng, Phó Tư lệnh chiến dịch, chỉ huy cánh quân phía Đông.\n' +
      '- **Đinh Đức Thiện (1914 – 1987):** Trung tướng, Phó Tư lệnh chiến dịch phụ trách hậu cần.\n' +
      '- **Bùi Quang Thận (1948 – 2012):** Đại úy, Đại đội trưởng xe tăng Lữ đoàn 203, người chỉ huy xe tăng 390 húc đổ cổng Dinh Độc Lập và cắm cờ giải phóng lên nóc Dinh trưa 30/4/1975.\n' +
      '- **Vũ Đăng Toàn (1947 – nay):** Chính trị viên xe tăng 390, người ra lệnh húc đổ cổng Dinh Độc Lập.\n' +
      '- **Nguyễn Thành Trung (1947 – nay):** Phi công, dẫn đầu Phi đội "Quyết Thắng" ném bom sân bay Tân Sơn Nhất chiều 28/4/1975. Trước đó, ngày 8/4/1975 đã ném bom Dinh Độc Lập.\n' +
      '- **Bùi Tín (1927 – 2018):** Đại tá, nhà báo quân đội, có mặt tại Dinh Độc Lập trưa 30/4/1975 và là người tiếp nhận lời tuyên bố đầu hàng của Dương Văn Minh.\n' +
      '- **Dương Văn Minh (1916 – 2001):** Tổng thống cuối cùng của Việt Nam Cộng hòa, tuyên bố đầu hàng vô điều kiện trưa 30/4/1975.\n' +
      '- **Nguyễn Văn Thiệu (1923 – 2001):** Tổng thống Việt Nam Cộng hòa, từ chức 21/4/1975, rời Sài Gòn 25/4/1975.\n' +
      '- **Trần Văn Hương (1902 – 1982):** Tổng thống Việt Nam Cộng hòa từ 21 – 28/4/1975, sau đó trao quyền cho Dương Văn Minh.',
  },
];

async function run() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    username: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || '',
    database: process.env.DATABASE_NAME || 'vietnam_history',
    entities: [User, Topic, Lesson, LessonChunk, Quiz, Question, Answer, UserProgress, Badge, UserBadge],
    synchronize: true,
    charset: 'utf8mb4',
  });

  await dataSource.initialize();
  const topicRepo = dataSource.getRepository(Topic);
  const lessonRepo = dataSource.getRepository(Lesson);

  if (RESET) {
    const slugs = LESSONS.map((l) => l.slug);
    const deleted = await lessonRepo
      .createQueryBuilder()
      .delete()
      .where('slug IN (:...slugs)', { slugs })
      .execute();
    console.log(`[seed:lessons] --reset: đã xóa ${deleted.affected ?? 0} bài học cũ theo slug.`);
  }

  const topicIdByKey: Record<string, number> = {};
  for (const [key, t] of Object.entries(TOPICS)) {
    let topic = await topicRepo.findOne({ where: { name: t.name } });
    if (!topic) {
      topic = await topicRepo.save(topicRepo.create(t));
      console.log(`[seed:lessons] + Tạo topic: ${topic.name} (id=${topic.id})`);
    } else {
      console.log(`[seed:lessons] = Topic đã có: ${topic.name} (id=${topic.id})`);
    }
    topicIdByKey[key] = topic.id;
  }

  let created = 0;
  let updated = 0;
  let skipped = 0;
  for (const l of LESSONS) {
    const exists = await lessonRepo.findOne({ where: { slug: l.slug } });
    const { topicKey, ...rest } = l;
    const payload = {
      ...rest,
      topicId: topicIdByKey[topicKey],
      thumbnailUrl: l.linkImages[0],
      content: buildContent(l),
    };

    if (exists) {
      // Backfill structured sections and media for previously seeded lessons.
      if (
        !exists.context ||
        !exists.developments ||
        !exists.result ||
        !exists.significance ||
        !exists.figures ||
        JSON.stringify(exists.linkVideos || []) !== JSON.stringify(l.linkVideos) ||
        JSON.stringify(exists.linkImages || []) !== JSON.stringify(l.linkImages) ||
        exists.thumbnailUrl !== l.linkImages[0]
      ) {
        await lessonRepo.update(exists.id, payload);
        updated++;
        console.log(`[seed:lessons] ~ (${exists.id}) Cập nhật nội dung/media: ${l.title}`);
      } else {
        skipped++;
      }
      continue;
    }
    const lesson = lessonRepo.create(payload);
    const saved = await lessonRepo.save(lesson);
    created++;
    console.log(`[seed:lessons] + (${saved.id}) ${saved.title}`);
  }

  console.log(`[seed:lessons] Tổng: tạo mới ${created}, cập nhật ${updated}, bỏ qua ${skipped}.`);
  console.log('        Dùng `npm run seed:lessons -- --reset` để xóa rồi tạo lại các bài theo slug.');

  await dataSource.destroy();
}

run().catch((err) => {
  console.error('[seed:lessons] Lỗi:', err);
  process.exit(1);
});
