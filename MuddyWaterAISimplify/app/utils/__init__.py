# 工具初始化
from .text_simplifier import simpl_simplifier

print("[Utils] 导入文本简化器完成！")
print(f"[Utils] simpl_simplifier: {simpl_simplifier}")
print(f"[Utils] simpl_simplifier是否有simplify方法: {hasattr(simpl_simplifier, 'simplify') if simpl_simplifier else 'None'}")

