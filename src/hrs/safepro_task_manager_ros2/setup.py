from setuptools import setup

package_name = "safepro_task_manager_ros2"

setup(
    name=package_name,
    version="1.0.0",
    packages=[package_name],
    install_requires=["setuptools"],
    zip_safe=True,
    maintainer="safepro",
    maintainer_email="user@example.com",
    description="safepro-hrs task manager for ROS2 Humble",
    license="MIT",
    tests_require=["pytest"],
    entry_points={
        "console_scripts": [],
    },
)
