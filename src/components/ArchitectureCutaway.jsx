import a from "./architecture.module.css";

export default function ArchitectureCutaway({ architecture }) {
  return (
    <figure className={a.figure}>
      {architecture.layers.map((layer, index) => (
        <div key={layer.label} className={a.layer}>
          <div className={a.layerLabel}>
            <div className="flex items-baseline gap-3">
              <span className={a.layerNum}>{String(index + 1).padStart(2, "0")}</span>
              <p className={a.layerTitle}>{layer.label}</p>
            </div>
            <span className={a.layerCount}>{String(layer.nodes.length).padStart(2, "0")}</span>
          </div>
          <div className={a.nodes}>
            {layer.nodes.map((node) => (
              <div key={node.id} className={a.node}>
                <p className={a.nodeTitle}>{node.title}</p>
                <p className={a.nodeSub}>{node.sub}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
      <figcaption className={a.caption}>{architecture.caption}</figcaption>
    </figure>
  );
}
