import styles from "./SyntaxGuide.module.css";

const ROWS: [string, string][] = [
  ["*g5..g1", "난이도 범위. b s g p d r 뒤에 5~1"],
  ["*g", "한 단계 전체"],
  ["#dp", "알고리즘 태그"],
  ["s#1000..", "푼 사람 1000명 이상"],
  ["-@$me", "내가 풀지 않은 문제"],
  ["@handle", "그 사용자가 푼 문제"],
  ["lang:ko", "한국어 문제"],
  ['"최소 스패닝"', "제목에 들어간 문구"],
];

const OPERATORS: [string, string][] = [
  ["공백", "그리고"],
  ["|", "또는"],
  ["-", "제외"],
  ["( )", "묶기"],
];

export function SyntaxGuide() {
  return (
    <div className={styles.guide}>
      <table className={styles.table}>
        <tbody>
          {ROWS.map(([example, meaning]) => (
            <tr key={example}>
              <td>
                <code>{example}</code>
              </td>
              <td>{meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.operators}>
        {OPERATORS.map(([op, meaning]) => (
          <span key={op}>
            <code>{op}</code> {meaning}
          </span>
        ))}
      </p>
      <p className={styles.example}>
        예: <code>*g5..g1 #dp -@$me</code>
      </p>
    </div>
  );
}
