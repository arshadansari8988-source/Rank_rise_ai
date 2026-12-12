import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronDown, Copy, Check, Maximize2, Minimize2, Network } from 'lucide-react';

function normalizeToTree(input, fallbackTitle = 'Main Topic') {
  if (input === null || input === undefined || input === '') return [];

  let data = input;
  if (typeof data === 'string') {
    const trimmed = data.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        data = JSON.parse(trimmed);
      } catch {
        return [{ title: trimmed, children: [] }];
      }
    } else {
      return [{ title: trimmed, children: [] }];
    }
  }

  if (Array.isArray(data)) {
    return data
      .map((item, idx) => {
        if (typeof item === 'string' || typeof item === 'number') {
          return { title: String(item), children: [] };
        }
        if (item && typeof item === 'object') {
          if ('title' in item || 'name' in item || 'label' in item) {
            const title = String(item.title ?? item.name ?? item.label ?? `Item ${idx + 1}`);
            const rawChildren = item.children ?? item.subtopics ?? item.items ?? [];
            return { title, children: normalizeToTree(rawChildren) };
          }
          return normalizeToTree(item)[0] || null;
        }
        return null;
      })
      .filter(Boolean);
  }

  if (typeof data === 'object') {
    if ('title' in data && ('children' in data || 'subtopics' in data)) {
      return [
        {
          title: String(data.title || fallbackTitle),
          children: normalizeToTree(data.children ?? data.subtopics ?? []),
        },
      ];
    }
    return Object.entries(data).map(([key, val]) => ({
      title: key,
      children: normalizeToTree(val),
    }));
  }

  return [{ title: String(data), children: [] }];
}

function treeToText(nodes, depth = 0) {
  return nodes
    .map((node) => {
      const indent = '  '.repeat(depth);
      const line = `${indent}- ${node.title}`;
      if (node.children && node.children.length > 0) {
        return `${line}\n${treeToText(node.children, depth + 1)}`;
      }
      return line;
    })
    .join('\n');
}

const MindMapNode = ({ node, depth, expandedMap, onToggle, path }) => {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedMap[path] ?? depth === 0;

  if (!hasChildren) {
    return (
      <div className="flex items-start gap-2.5 py-1.5 pl-2 text-sm text-slate-300">
        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary/70 shrink-0" />
        <span className="leading-relaxed break-words">{node.title}</span>
      </div>
    );
  }

  return (
    <div className={depth === 0 ? 'rounded-2xl border border-white/10 bg-white/[0.02] p-4' : 'pl-3 border-l border-white/10 ml-2'}>
      <button
        type="button"
        onClick={() => onToggle(path)}
        className="w-full flex items-center gap-2.5 text-left group py-1"
      >
        <span className="text-primary shrink-0">
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </span>
        <span
          className={
            depth === 0
              ? 'font-bold text-base text-white group-hover:text-primary transition-colors break-words'
              : 'font-semibold text-sm text-slate-200 group-hover:text-primary transition-colors break-words'
          }
        >
          {node.title}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden mt-2 space-y-1.5 pl-2"
          >
            {node.children.map((child, i) => (
              <MindMapNode
                key={`${path}-${i}`}
                node={child}
                depth={depth + 1}
                expandedMap={expandedMap}
                onToggle={onToggle}
                path={`${path}-${i}`}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MindMap = ({ data }) => {
  const tree = useMemo(() => normalizeToTree(data), [data]);
  const [expandedMap, setExpandedMap] = useState({});
  const [copied, setCopied] = useState(false);

  if (!tree || tree.length === 0) {
    return (
      <div className="p-10 rounded-3xl border border-white/10 bg-white/[0.02] text-center space-y-3">
        <Network className="mx-auto text-slate-500" size={32} />
        <p className="text-slate-400 text-sm font-medium">
          No mind map yet. Upload your notes and click Generate to create one.
        </p>
      </div>
    );
  }

  const toggleNode = (path) => {
    setExpandedMap((prev) => ({
      ...prev,
      [path]: !(prev[path] ?? path.split('-').length === 1),
    }));
  };

  const setAll = (expanded) => {
    const next = {};
    const walk = (nodes, prefix) => {
      nodes.forEach((n, i) => {
        const p = prefix ? `${prefix}-${i}` : `${i}`;
        next[p] = expanded;
        if (n.children?.length) walk(n.children, p);
      });
    };
    walk(tree, '');
    setExpandedMap(next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(treeToText(tree));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setAll(true)}
          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-colors"
        >
          <Maximize2 size={13} /> Expand all
        </button>
        <button
          type="button"
          onClick={() => setAll(false)}
          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-colors"
        >
          <Minimize2 size={13} /> Collapse all
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 text-xs font-bold text-primary flex items-center gap-1.5 transition-colors"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy as text'}
        </button>
      </div>

      <div className="space-y-3">
        {tree.map((node, i) => (
          <MindMapNode
            key={i}
            node={node}
            depth={0}
            expandedMap={expandedMap}
            onToggle={toggleNode}
            path={`${i}`}
          />
        ))}
      </div>
    </div>
  );
};

export default MindMap;
