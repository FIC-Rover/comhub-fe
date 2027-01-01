import type { PhrasingContent, Root } from 'mdast'
import Markdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link } from 'react-router-dom'
import { wikiHref, wikiTitle } from './wikiLinks'
import styles from './KnowledgeWiki.module.css'

function wikiLinks() {
  return (tree: Root) => {
    function replace(parent: { children: unknown[] }) {
      parent.children = parent.children.flatMap<unknown>(node => {
        if (!node || typeof node !== 'object' || !('type' in node)) return [node]
        if (node.type === 'link' || node.type === 'linkReference') return [node]
        if ('children' in node && Array.isArray(node.children)) replace(node as { children: unknown[] })
        if (node.type !== 'text' || !('value' in node) || typeof node.value !== 'string') return [node]
        const nodes: PhrasingContent[] = []
        let offset = 0
        for (const match of node.value.matchAll(/\[\[([a-z0-9_-]+(?:\/[a-z0-9_-]+)*)(?:\|([^\]\n]+))?\]\]/g)) {
          nodes.push({ type: 'text', value: node.value.slice(offset, match.index) })
          nodes.push({ type: 'link', url: wikiHref({ article: match[1] }),
            children: [{ type: 'text', value: match[2] || wikiTitle(match[1]) }] })
          offset = match.index + match[0].length
        }
        return offset ? [...nodes, { type: 'text', value: node.value.slice(offset) }] : [node]
      })
    }
    replace(tree)
  }
}

export function WikiMarkdown({ content }: { content: string }) {
  return <div className={styles.markdown}>
    <Markdown skipHtml remarkPlugins={[wikiLinks, remarkGfm]}
      urlTransform={(url, key) => key === 'href' ? defaultUrlTransform(url) : ''}
      components={{
        a: ({ href, children }) => href?.startsWith(wikiHref({ article: '' }))
          ? <Link to={href}>{children}</Link>
          : href?.startsWith('https://') ? <a href={href} target="_blank" rel="noreferrer">{children}</a> : <>{children}</>,
        img: ({ alt }) => alt ? <span>{alt}</span> : null,
      }}>{content}</Markdown>
  </div>
}
